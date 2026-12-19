import { CompileError } from './errors';
import {
  NodeAssign,
  NodeAssignAdd,
  NodeAssignDiv,
  NodeAssignMulti,
  NodeAssignSimple,
  NodeAssignSub,
  NodeBinExpr,
  NodeBinExprAdd,
  NodeBinExprDiv,
  NodeBinExprEqual,
  NodeBinExprGreater,
  NodeBinExprGreaterEqual,
  NodeBinExprLesser,
  NodeBinExprLesserEqual,
  NodeBinExprMulti,
  NodeBinExprNotEqual,
  NodeBinExprSub,
  NodeBlock,
  NodeControl,
  NodeDefineExprIntLit,
  NodeElse,
  NodeElseIf,
  NodeElseScope,
  NodeExpr,
  NodeFor,
  NodeIf,
  NodePrintArgsDefineExpr,
  NodePrintArgsIdent,
  NodeProg,
  NodeScope,
  NodeStmt,
  NodeStmtAssign,
  NodeStmtConst,
  NodeStmtDefine,
  NodeStmtExit,
  NodeStmtLet,
  NodeStmtPrint,
  NodeStmtPrintLn,
  NodeTerm,
  NodeTermIdent,
  NodeTermIntLit,
  NodeTermParen,
  NodeTermPostIncrement,
  NodeTermPreDecrement,
  NodeTermPreIncrement,
  NodeWhile,
} from './node';
import { Token } from './token';

type Var = {
  stack_location: number;
  /** `let` variables are mutable, `const` ones are not. */
  mutable: boolean;
};

type Define = {
  type: 'int' | 'string';
  value: string;
};

/** Condition code of `cmov` that sets the result to 0, per comparison. */
const comparisons = new Map<unknown, string>([
  [NodeBinExprGreater, 'be'],
  [NodeBinExprLesser, 'ae'],
  [NodeBinExprGreaterEqual, 'b'],
  [NodeBinExprLesserEqual, 'a'],
  [NodeBinExprEqual, 'ne'],
  [NodeBinExprNotEqual, 'e'],
]);

/**
 * Escape bytes for a GNU as `.ascii` string: printable ASCII stays as it is,
 * every other byte becomes a three-digit octal escape.
 */
function escape_ascii(bytes: Buffer): string {
  let escaped: string = '';
  for (const byte of bytes) {
    const char: string = String.fromCharCode(byte);
    if (byte >= 0x20 && byte <= 0x7e && char !== '"' && char !== '\\') {
      escaped += char;
    } else {
      escaped += '\\' + byte.toString(8).padStart(3, '0');
    }
  }
  return escaped;
}

export class Producer {
  private root: NodeProg;
  private text: string[] = [];
  private vars: Map<string, Var> = new Map();
  private defines: Map<string, Define> = new Map();
  /** String literals to put in .rodata, by content, with their label. */
  private strings: Map<string, string> = new Map();
  private stack_size: number = 0;
  private label_count: number = 0;
  private scopes: number[] = [];

  /**
   * @param {NodeProg} root Program from the parser.
   */
  public constructor(root: NodeProg) {
    this.root = root;
  }

  private emit(instruction: string): void {
    this.text.push(`\t${instruction}`);
  }

  private emit_label(label: string): void {
    this.text.push(`${label}:`);
  }

  private pop(reg: string): void {
    this.emit(`pop %${reg}`);
    this.stack_size--;
  }

  private push(reg: string): void {
    this.emit(`push %${reg}`);
    this.stack_size++;
  }

  /** Address of a variable, relative to the current top of the stack. */
  private var_address(curr_var: Var): string {
    return `${(this.stack_size - 1 - curr_var.stack_location) * 8}(%rsp)`;
  }

  private name(ident: Token): string {
    return ident.value ?? '';
  }

  /** The variable an identifier names, or a compile error. */
  private lookup_var(ident: Token, action: 'assign to' | 'modify'): Var {
    const name: string = this.name(ident);
    if (this.defines.has(name)) {
      throw new CompileError(
        `cannot ${action} '${name}': it is a define`,
        ident.position,
      );
    }
    const curr_var: Var | undefined = this.vars.get(name);
    if (curr_var == null) {
      throw new CompileError(`undeclared identifier '${name}'`, ident.position);
    }
    if (!curr_var.mutable) {
      throw new CompileError(
        `cannot ${action} '${name}': it is a constant`,
        ident.position,
      );
    }
    return curr_var;
  }

  private produce_term(term: NodeTerm): void {
    const value = term.value;
    if (value instanceof NodeTermIntLit) {
      this.emit(`mov $${value.int_lit.value}, %rax`);
      this.push('rax');
    } else if (value instanceof NodeTermIdent) {
      const name: string = this.name(value.ident);
      const curr_define: Define | undefined = this.defines.get(name);
      if (curr_define != null) {
        if (value.post != null) {
          this.lookup_var(value.ident, 'modify');
        }
        if (curr_define.type === 'string') {
          throw new CompileError(
            `'${name}' is a string define and cannot be used as a number`,
            value.ident.position,
          );
        }
        this.emit(`mov $${curr_define.value}, %rax`);
        this.push('rax');
        return;
      }

      const curr_var: Var | undefined = this.vars.get(name);
      if (curr_var == null) {
        throw new CompileError(
          `undeclared identifier '${name}'`,
          value.ident.position,
        );
      }
      if (value.post != null) {
        this.lookup_var(value.ident, 'modify');
      }
      this.emit(`mov ${this.var_address(curr_var)}, %rax`);
      this.push('rax');
      if (value.post != null) {
        const op: string =
          value.post.value instanceof NodeTermPostIncrement ? 'incq' : 'decq';
        this.emit(`${op} ${this.var_address(curr_var)}`);
      }
    } else if (value instanceof NodeTermParen) {
      this.produce_expr(value.expr);
    } else if (
      value instanceof NodeTermPreIncrement ||
      value instanceof NodeTermPreDecrement
    ) {
      const curr_var: Var = this.lookup_var(value.ident, 'modify');
      const op: string =
        value instanceof NodeTermPreIncrement ? 'incq' : 'decq';
      this.emit(`${op} ${this.var_address(curr_var)}`);
      this.emit(`mov ${this.var_address(curr_var)}, %rax`);
      this.push('rax');
    }
  }

  private produce_bin_expr(bin_expr: NodeBinExpr): void {
    const value = bin_expr.value;
    this.produce_expr(value.rhs);
    this.produce_expr(value.lhs);
    this.pop('rax'); // lhs
    this.pop('rbx'); // rhs

    if (value instanceof NodeBinExprAdd) {
      this.emit('add %rbx, %rax');
    } else if (value instanceof NodeBinExprSub) {
      this.emit('sub %rbx, %rax');
    } else if (value instanceof NodeBinExprMulti) {
      this.emit('mulq %rbx');
    } else if (value instanceof NodeBinExprDiv) {
      this.emit('mov $0, %rdx');
      this.emit('divq %rbx');
    } else {
      // Comparisons are unsigned and give 1 or 0.
      const condition: string | undefined = comparisons.get(value.constructor);
      this.emit('cmp %rbx, %rax');
      this.emit('mov $1, %rax');
      this.emit('mov $0, %rbx');
      this.emit(`cmov${condition} %rbx, %rax`);
    }
    this.push('rax');
  }

  private produce_expr(expr: NodeExpr): void {
    if (expr.value instanceof NodeTerm) {
      this.produce_term(expr.value);
    } else if (expr.value instanceof NodeBinExpr) {
      this.produce_bin_expr(expr.value);
    }
  }

  private declare(ident: Token): string {
    const name: string = this.name(ident);
    if (this.vars.has(name) || this.defines.has(name)) {
      throw new CompileError(`'${name}' is already declared`, ident.position);
    }
    return name;
  }

  private produce_stmt(stmt: NodeStmt): void {
    const value = stmt.value;
    if (value instanceof NodeStmtExit) {
      this.produce_expr(value.expr);
      this.emit('mov $60, %rax');
      this.pop('rdi');
      this.emit('syscall');
    } else if (value instanceof NodeStmtLet || value instanceof NodeStmtConst) {
      const name: string = this.declare(value.ident);
      // The value is computed before the name exists: `let x = x;` is an error.
      this.produce_expr(value.expr);
      this.vars.set(name, {
        stack_location: this.stack_size - 1,
        mutable: value instanceof NodeStmtLet,
      });
    } else if (value instanceof NodeStmtDefine) {
      const name: string = this.declare(value.ident);
      const define_expr = value.define_expr.value;
      if (define_expr instanceof NodeDefineExprIntLit) {
        this.defines.set(name, {
          type: 'int',
          value: define_expr.int_lit.value ?? '',
        });
      } else {
        this.defines.set(name, {
          type: 'string',
          value: define_expr.string_lit.value ?? '',
        });
      }
    } else if (value instanceof NodeStmtPrint) {
      this.produce_print(value, '');
    } else if (value instanceof NodeStmtPrintLn) {
      this.produce_print(value, '\n');
    } else if (value instanceof NodeStmtAssign) {
      this.produce_assign(value.assign);
    } else if (value instanceof NodeExpr) {
      this.produce_expr(value);
      this.pop('rax');
    }
  }

  private produce_assign(assign: NodeAssign): void {
    const value = assign.value;
    const current_var: Var = this.lookup_var(value.ident, 'assign to');

    this.produce_expr(value.expr);
    this.pop('rax');
    const address: string = this.var_address(current_var);

    if (value instanceof NodeAssignSimple) {
      this.emit(`mov %rax, ${address}`);
    } else if (value instanceof NodeAssignAdd) {
      this.emit(`add %rax, ${address}`);
    } else if (value instanceof NodeAssignSub) {
      this.emit(`sub %rax, ${address}`);
    } else if (value instanceof NodeAssignMulti) {
      this.emit(`mulq ${address}`);
      this.emit(`mov %rax, ${address}`);
    } else if (value instanceof NodeAssignDiv) {
      this.emit(`xchg %rax, ${address}`);
      this.emit('mov $0, %rdx');
      this.emit(`divq ${address}`);
      this.emit(`mov %rax, ${address}`);
    }
  }

  /** Label of a string literal in .rodata; the same text shares one label. */
  private string_label(text: string): string {
    let label: string | undefined = this.strings.get(text);
    if (label == null) {
      label = `str${this.strings.size}`;
      this.strings.set(text, label);
    }
    return label;
  }

  /** Write the exact UTF-8 bytes of a text to stdout. */
  private produce_write(text: string): void {
    if (text.length === 0) {
      return;
    }
    const label: string = this.string_label(text);
    this.emit('mov $1, %rax');
    this.emit('mov $1, %rdi');
    this.emit(`lea ${label}(%rip), %rsi`);
    this.emit(`mov $${label}_len, %rdx`);
    this.emit('syscall');
  }

  private produce_print(
    print: NodeStmtPrint | NodeStmtPrintLn,
    end: string,
  ): void {
    const args = print.print_args.value;
    if (args instanceof NodePrintArgsDefineExpr) {
      const define_expr = args.define_expr.value;
      const text: string =
        define_expr instanceof NodeDefineExprIntLit
          ? (define_expr.int_lit.value ?? '')
          : (define_expr.string_lit.value ?? '');
      this.produce_write(text + end);
      return;
    }

    if (args instanceof NodePrintArgsIdent) {
      const name: string = this.name(args.ident);
      const curr_define: Define | undefined = this.defines.get(name);
      if (curr_define != null) {
        this.produce_write(curr_define.value + end);
        return;
      }
      const curr_var: Var | undefined = this.vars.get(name);
      if (curr_var == null) {
        throw new CompileError(
          `undeclared identifier '${name}'`,
          args.ident.position,
        );
      }
      this.emit(`mov ${this.var_address(curr_var)}, %rdi`);
      this.emit('call io.print');
      this.produce_write(end);
    }
  }

  private produce_else(_else: NodeElse): void {
    if (_else.value instanceof NodeElseIf) {
      this.produce_if(_else.value._if);
    } else if (_else.value instanceof NodeElseScope) {
      this.produce_scope(_else.value.scope);
    }
  }

  private produce_if(_if: NodeIf): void {
    this.produce_expr(_if.expr);
    this.pop('rax');
    const else_label: string = this.create_label();
    const endif_label: string = this.create_label();
    this.emit('test %rax, %rax');
    this.emit(`jz ${else_label}`);
    this.produce_scope(_if.scope);
    this.emit(`jmp ${endif_label}`);
    this.emit_label(else_label);
    if (_if._else != null) {
      this.produce_else(_if._else);
    }
    this.emit_label(endif_label);
  }

  private produce_scope(scope: NodeScope): void {
    this.begin_scope();
    for (const block of scope.blocks) {
      this.produce_block(block);
    }
    this.end_scope();
  }

  private begin_scope(): void {
    this.scopes.push(this.vars.size);
  }

  private end_scope(): void {
    const pop_count: number =
      this.vars.size - (this.scopes.pop() ?? this.vars.size);
    if (pop_count > 0) {
      this.emit(`add $${pop_count * 8}, %rsp`);
    }
    this.stack_size -= pop_count;
    // Variables are kept in declaration order: the last ones are the scope's.
    this.vars = new Map(
      Array.from(this.vars).slice(0, this.vars.size - pop_count),
    );
  }

  private create_label(): string {
    return `.L${this.label_count++}`;
  }

  private produce_control(control: NodeControl): void {
    const value = control.value;
    if (value instanceof NodeIf) {
      this.produce_if(value);
    } else if (value instanceof NodeWhile) {
      const start_label: string = this.create_label();
      const end_label: string = this.create_label();
      this.emit_label(start_label);
      this.produce_expr(value.expr);
      this.pop('rax');
      this.emit('test %rax, %rax');
      this.emit(`jz ${end_label}`);
      this.produce_scope(value.scope);
      this.emit(`jmp ${start_label}`);
      this.emit_label(end_label);
    } else if (value instanceof NodeFor) {
      // The variables of the init statement live in a scope around the loop.
      this.begin_scope();
      if (value.begin_stmt != null) {
        this.produce_stmt(value.begin_stmt);
      }
      const start_label: string = this.create_label();
      const end_label: string = this.create_label();
      this.emit_label(start_label);
      this.produce_expr(value.expr);
      this.pop('rax');
      this.emit('test %rax, %rax');
      this.emit(`jz ${end_label}`);
      this.produce_scope(value.scope);
      if (value.loop_stmt != null) {
        this.produce_stmt(value.loop_stmt);
      }
      this.emit(`jmp ${start_label}`);
      this.emit_label(end_label);
      this.end_scope();
    }
  }

  private produce_block(block: NodeBlock): void {
    if (block.value instanceof NodeScope) {
      this.produce_scope(block.value);
    } else if (block.value instanceof NodeStmt) {
      this.produce_stmt(block.value);
    } else if (block.value instanceof NodeControl) {
      this.produce_control(block.value);
    }
  }

  private rodata(): string[] {
    if (this.strings.size === 0) {
      return [];
    }
    const lines: string[] = ['', '.section .rodata'];
    for (const [text, label] of this.strings) {
      lines.push(
        `${label}:\t.ascii "${escape_ascii(Buffer.from(text, 'utf8'))}"`,
      );
      lines.push(`\t${label}_len = . - ${label}`);
    }
    return lines;
  }

  /** Generate the whole assembly program. */
  public producer(): string {
    for (const block of this.root.blocks) {
      this.produce_block(block);
    }

    this.emit('mov $60, %rax');
    this.emit('mov $0, %rdi');
    this.emit('syscall');

    return [
      '.global _start',
      '',
      '.section .text',
      '_start:',
      ...this.text,
      ...this.rodata(),
      '',
      '.section .note.GNU-stack,"",@progbits',
      '',
    ].join('\n');
  }
}
