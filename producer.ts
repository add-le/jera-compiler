import { appendFileSync } from 'node:fs';
import { EXIT_FAILURE } from './constants';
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
  NodeDefineExprStringLit,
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
  NodeTermPostDecrement,
  NodeTermPostIncrement,
  NodeTermPreDecrement,
  NodeTermPreIncrement,
  NodeWhile,
} from './node';

type Var = {
  stack_location: number;
};

type Define = {
  value: string;
  type: 'asciz' | 'quad';
};

export class Producer {
  private root: NodeProg;
  private vars: Map<string, Var>;
  private defines: Map<string, Define>;
  private stack_size: number = 0;
  private label_count: number = 0;
  private define_count: number = 0;
  private scopes: number[] = [];
  private filename: string = 'jera.s';

  /**
   *
   * @param {NodeProg} root
   * @param {string} filename Name of the assembly file produce.
   */
  public constructor(root: NodeProg, filename: string) {
    this.root = root;
    this.vars = new Map();
    this.defines = new Map();
    this.filename = filename.replace('.jera', '.s');
  }

  private pop(reg: string): void {
    appendFileSync(this.filename, `\tpop %${reg}\n`);
    this.stack_size--;
  }

  private push(reg: string): void {
    appendFileSync(this.filename, `\tpush %${reg}\n`);
    this.stack_size++;
  }

  private produce_term(term: NodeTerm): void {
    if (term.value instanceof NodeTermIntLit) {
      appendFileSync(
        this.filename,
        `\tmov $${term.value.int_lit.value}, %rax\n`
      );
      this.push('rax');
    } else if (term.value instanceof NodeTermIdent) {
      const curr_var: Var | undefined = this.vars.get(
        term.value.ident.value ?? ''
      );
      const curr_define: Define | undefined = this.defines.get(
        term.value.ident.value ?? ''
      );
      if (curr_define != null && term.value.post != null) {
        console.error('Define quad or asciz are immutable.');
        process.exit(EXIT_FAILURE);
      }
      if (curr_var != null) {
        appendFileSync(
          this.filename,
          `\tmov ${
            (this.stack_size - 1 - curr_var.stack_location) * 8
          }(%rsp), %rax\n`
        );
        this.push('rax');
        if (term.value.post != null) {
          if (term.value.post.value instanceof NodeTermPostIncrement) {
            appendFileSync(
              this.filename,
              `\tincq ${
                (this.stack_size - 1 - curr_var.stack_location) * 8
              }(%rsp)\n`
            );
          } else if (term.value.post.value instanceof NodeTermPostDecrement) {
            appendFileSync(
              this.filename,
              `\tdecq ${
                (this.stack_size - 1 - curr_var.stack_location) * 8
              }(%rsp)\n`
            );
          }
        }
      } else if (curr_define != null) {
        appendFileSync(
          this.filename,
          `\tmov ${term.value.ident.value}, %rax\n`
        );
        this.push('rax');
      } else {
        console.error(`Invalid identifier '${term.value.ident.value}'`);
        process.exit(EXIT_FAILURE);
      }
    } else if (term.value instanceof NodeTermParen) {
      this.produce_expr(term.value.expr);
    } else if (term.value instanceof NodeTermPreIncrement) {
      const ident: string | null = term.value.ident.value;
      if (ident != null) {
        if (this.defines.has(ident)) {
          console.error('Define quad or asciz are immutable.');
          process.exit(EXIT_FAILURE);
        }
        const curr_var: Var | undefined = this.vars.get(ident);
        if (curr_var == null) {
          console.error(`Invalid identifier '${ident}'.`);
          process.exit(EXIT_FAILURE);
        }
        appendFileSync(
          this.filename,
          `\tincq ${
            (this.stack_size - 1 - curr_var.stack_location) * 8
          }(%rsp)\n`
        );
        appendFileSync(
          this.filename,
          `\tmov ${
            (this.stack_size - 1 - curr_var.stack_location) * 8
          }(%rsp), %rax\n`
        );
        this.push('rax');
      } else {
        console.error('Unreachable code.');
        process.exit(EXIT_FAILURE);
      }
    } else if (term.value instanceof NodeTermPreDecrement) {
      const ident: string | null = term.value.ident.value;
      if (ident != null) {
        if (this.defines.has(ident)) {
          console.error('Define quad or asciz are immutable.');
          process.exit(EXIT_FAILURE);
        }
        const curr_var: Var | undefined = this.vars.get(ident);
        if (curr_var == null) {
          console.error(`Invalid identifier '${ident}'.`);
          process.exit(EXIT_FAILURE);
        }
        appendFileSync(
          this.filename,
          `\tdecq ${
            (this.stack_size - 1 - curr_var.stack_location) * 8
          }(%rsp)\n`
        );
        appendFileSync(
          this.filename,
          `\tmov ${
            (this.stack_size - 1 - curr_var.stack_location) * 8
          }(%rsp), %rax\n`
        );
        this.push('rax');
      } else {
        console.error('Unreachable code.');
        process.exit(EXIT_FAILURE);
      }
    }
  }

  private produce_bin_expr(bin_expr: NodeBinExpr): void {
    if (bin_expr.value instanceof NodeBinExprAdd) {
      this.produce_expr(bin_expr.value.rhs);
      this.produce_expr(bin_expr.value.lhs);
      this.pop('rax');
      this.pop('rbx');
      appendFileSync(this.filename, '\tadd %rax, %rbx\n');
      this.push('rbx');
    } else if (bin_expr.value instanceof NodeBinExprSub) {
      this.produce_expr(bin_expr.value.rhs);
      this.produce_expr(bin_expr.value.lhs);
      this.pop('rax');
      this.pop('rbx');
      appendFileSync(this.filename, '\tsub %rbx, %rax\n');
      this.push('rax');
    } else if (bin_expr.value instanceof NodeBinExprDiv) {
      this.produce_expr(bin_expr.value.rhs);
      this.produce_expr(bin_expr.value.lhs);
      this.pop('rax');
      this.pop('rbx');
      appendFileSync(this.filename, '\tmov $0, %rdx\n');
      appendFileSync(this.filename, '\tdivq %rbx\n');
      this.push('rax');
    } else if (bin_expr.value instanceof NodeBinExprMulti) {
      this.produce_expr(bin_expr.value.rhs);
      this.produce_expr(bin_expr.value.lhs);
      this.pop('rax');
      this.pop('rbx');
      appendFileSync(this.filename, '\tmulq %rbx\n');
      this.push('rax');
    } else if (bin_expr.value instanceof NodeBinExprGreater) {
      this.produce_expr(bin_expr.value.rhs);
      this.produce_expr(bin_expr.value.lhs);
      this.pop('rax');
      this.pop('rbx');
      appendFileSync(this.filename, '\tcmp %rbx, %rax\n');
      appendFileSync(this.filename, '\tmov $1, %rax\n');
      appendFileSync(this.filename, '\tmov $0, %rbx\n');
      appendFileSync(this.filename, '\tcmovbe %rbx, %rax\n');
      this.push('rax');
    } else if (bin_expr.value instanceof NodeBinExprLesser) {
      this.produce_expr(bin_expr.value.rhs);
      this.produce_expr(bin_expr.value.lhs);
      this.pop('rax');
      this.pop('rbx');
      appendFileSync(this.filename, '\tcmp %rbx, %rax\n');
      appendFileSync(this.filename, '\tmov $1, %rax\n');
      appendFileSync(this.filename, '\tmov $0, %rbx\n');
      appendFileSync(this.filename, '\tcmovae %rbx, %rax\n');
      this.push('rax');
    } else if (bin_expr.value instanceof NodeBinExprGreaterEqual) {
      this.produce_expr(bin_expr.value.rhs);
      this.produce_expr(bin_expr.value.lhs);
      this.pop('rax');
      this.pop('rbx');
      appendFileSync(this.filename, '\tcmp %rbx, %rax\n');
      appendFileSync(this.filename, '\tmov $1, %rax\n');
      appendFileSync(this.filename, '\tmov $0, %rbx\n');
      appendFileSync(this.filename, '\tcmovb %rbx, %rax\n');
      this.push('rax');
    } else if (bin_expr.value instanceof NodeBinExprLesserEqual) {
      this.produce_expr(bin_expr.value.rhs);
      this.produce_expr(bin_expr.value.lhs);
      this.pop('rax');
      this.pop('rbx');
      appendFileSync(this.filename, '\tcmp %rbx, %rax\n');
      appendFileSync(this.filename, '\tmov $1, %rax\n');
      appendFileSync(this.filename, '\tmov $0, %rbx\n');
      appendFileSync(this.filename, '\tcmova %rbx, %rax\n');
      this.push('rax');
    } else if (bin_expr.value instanceof NodeBinExprEqual) {
      this.produce_expr(bin_expr.value.rhs);
      this.produce_expr(bin_expr.value.lhs);
      this.pop('rax');
      this.pop('rbx');
      appendFileSync(this.filename, '\tcmp %rbx, %rax\n');
      appendFileSync(this.filename, '\tmov $0, %rax\n');
      appendFileSync(this.filename, '\tmov $1, %rbx\n');
      appendFileSync(this.filename, '\tcmove %rbx, %rax\n');
      this.push('rax');
    } else if (bin_expr.value instanceof NodeBinExprNotEqual) {
      this.produce_expr(bin_expr.value.rhs);
      this.produce_expr(bin_expr.value.lhs);
      this.pop('rax');
      this.pop('rbx');
      appendFileSync(this.filename, '\tcmp %rbx, %rax\n');
      appendFileSync(this.filename, '\tmov $1, %rax\n');
      appendFileSync(this.filename, '\tmov $0, %rbx\n');
      appendFileSync(this.filename, '\tcmove %rbx, %rax\n');
      this.push('rax');
    }
  }

  private produce_expr(expr: NodeExpr): void {
    if (expr.value instanceof NodeTerm) {
      this.produce_term(expr.value);
    } else if (expr.value instanceof NodeBinExpr) {
      this.produce_bin_expr(expr.value);
    }
  }

  private produce_stmt(stmt: NodeStmt): void {
    if (stmt.value instanceof NodeStmtExit) {
      this.produce_expr(stmt.value.expr);
      appendFileSync(this.filename, '\tmov $60, %rax\n');
      this.pop('rdi');
      appendFileSync(this.filename, '\tsyscall\n');
    } else if (stmt.value instanceof NodeStmtLet) {
      if (
        this.vars.has(stmt.value.ident.value ?? '') ||
        this.defines.has(stmt.value.ident.value + '_' ?? '')
      ) {
        console.error(
          `Identifier already declared '${stmt.value.ident.value}'`
        );
        process.exit(EXIT_FAILURE);
      }
      const var_ident: Var = {
        stack_location: this.stack_size,
      };
      if (stmt.value.ident.value != null) {
        this.vars.set(stmt.value.ident.value, var_ident);
        this.produce_expr(stmt.value.expr);
      } else {
        console.error('Unreachable code');
        process.exit(EXIT_FAILURE);
      }
    } else if (stmt.value instanceof NodeStmtConst) {
      console.error('Not implemented');
      process.exit(EXIT_FAILURE);
    } else if (stmt.value instanceof NodeStmtDefine) {
      if (
        this.vars.has(stmt.value.ident.value ?? '') ||
        this.defines.has(stmt.value.ident.value + '_' ?? '')
      ) {
        console.error(
          `Identifier already declared '${stmt.value.ident.value}'`
        );
        process.exit(EXIT_FAILURE);
      }

      if (stmt.value.ident.value != null) {
        if (stmt.value.define_expr.value instanceof NodeDefineExprIntLit) {
          if (stmt.value.define_expr.value.int_lit.value != null) {
            this.defines.set(stmt.value.ident.value + '_', {
              value: stmt.value.define_expr.value.int_lit.value,
              type: 'quad',
            });
          } else {
            console.error('Unreachable code');
            process.exit(EXIT_FAILURE);
          }
        } else if (
          stmt.value.define_expr.value instanceof NodeDefineExprStringLit
        ) {
          if (stmt.value.define_expr.value.string_lit.value != null) {
            this.defines.set(stmt.value.ident.value + '_', {
              value: stmt.value.define_expr.value.string_lit.value,
              type: 'asciz',
            });
          } else {
            console.error('Unreachable code');
            process.exit(EXIT_FAILURE);
          }
        }
      } else {
        console.error('Unreachable code');
        process.exit(EXIT_FAILURE);
      }
    } else if (stmt.value instanceof NodeStmtPrint) {
      this.produce_print(stmt.value);
    } else if (stmt.value instanceof NodeStmtPrintLn) {
      this.produce_print(stmt.value);
      appendFileSync(this.filename, '\tmov $1, %rax\n');
      appendFileSync(this.filename, '\tmov $1, %rdi\n');
      appendFileSync(this.filename, '\tlea newline, %rsi\n');
      appendFileSync(this.filename, '\tmov $2, %rdx\n');
      appendFileSync(this.filename, '\tsyscall\n');
    } else if (stmt.value instanceof NodeStmtAssign) {
      this.produce_assign(stmt.value.assign);
    } else if (stmt.value instanceof NodeExpr) {
      this.produce_expr(stmt.value);
      this.pop('rax');
    }
  }

  private produce_assign(assign: NodeAssign): void {
    const ident: string | null = assign.value.ident.value;
    if (ident != null) {
      if (this.defines.has(ident + '_')) {
        console.error(`Define identifier could not be reassign '${ident}'`);
        process.exit(EXIT_FAILURE);
      }
      const current_var: Var | undefined = this.vars.get(ident);
      if (current_var == null) {
        console.error(`Identifier not declared '${ident}'`);
        process.exit(EXIT_FAILURE);
      }

      this.produce_expr(assign.value.expr);
      this.pop('rax');

      const stack_diff: number =
        (this.stack_size - current_var.stack_location - 1) * 8;

      if (assign.value instanceof NodeAssignSimple) {
        appendFileSync(this.filename, `\tmov %rax, ${stack_diff}(%rsp)\n`);
      } else if (assign.value instanceof NodeAssignAdd) {
        appendFileSync(this.filename, `\tadd %rax, ${stack_diff}(%rsp)\n`);
      } else if (assign.value instanceof NodeAssignSub) {
        appendFileSync(this.filename, `\tsub %rax, ${stack_diff}(%rsp)\n`);
      } else if (assign.value instanceof NodeAssignMulti) {
        appendFileSync(this.filename, `\tmulq ${stack_diff}(%rsp)\n`);
        appendFileSync(this.filename, `\tmov %rax, ${stack_diff}(%rsp)\n`);
      } else if (assign.value instanceof NodeAssignDiv) {
        appendFileSync(this.filename, `\txchg %rax, ${stack_diff}(%rsp)\n`);
        appendFileSync(this.filename, '\tmov $0, %rdx\n');
        appendFileSync(this.filename, `\tdivq ${stack_diff}(%rsp)\n`);
        appendFileSync(this.filename, `\tmov %rax, ${stack_diff}(%rsp)\n`);
      }
    } else {
      console.error('Unreachable code');
      process.exit(EXIT_FAILURE);
    }
  }

  private produce_print_args_ident(print_args_ident: NodePrintArgsIdent): void {
    const curr_var: Var | undefined = this.vars.get(
      print_args_ident.ident.value ?? ''
    );
    if (curr_var != null) {
      appendFileSync(
        this.filename,
        `\tmov ${
          (this.stack_size - 1 - curr_var.stack_location) * 8
        }(%rsp), %rdi\n`
      );
      appendFileSync(this.filename, '\tcall io.print\n');
    } else {
      console.error('Unreachable code');
      process.exit(EXIT_FAILURE);
    }
  }

  private produce_print(print: NodeStmtPrint): void {
    if (print.print_args.value instanceof NodePrintArgsIdent) {
      if (this.vars.has(print.print_args.value.ident.value ?? '')) {
        this.produce_print_args_ident(print.print_args.value);
        return;
      }

      if (!this.defines.has(print.print_args.value.ident.value + '_' ?? '')) {
        console.error(
          `Identifier not declared '${print.print_args.value.ident.value}'`
        );
        process.exit(EXIT_FAILURE);
      }

      const define_string: Define | undefined = this.defines.get(
        print.print_args.value.ident.value + '_' ?? ''
      );
      if (define_string != null) {
        if (define_string.type === 'asciz') {
          let define_string_length: number = define_string.value.length;
          if (define_string.value.includes('\\n')) {
            define_string_length--;
          }
          appendFileSync(this.filename, '\tmov $1, %rax\n');
          appendFileSync(this.filename, '\tmov $1, %rdi\n');
          appendFileSync(
            this.filename,
            `\tlea ${print.print_args.value.ident.value + '_'}, %rsi\n`
          );
          appendFileSync(
            this.filename,
            `\tmov $${define_string_length + 1}, %rdx\n`
          );
          appendFileSync(this.filename, '\tsyscall\n');
        } else if (define_string.type === 'quad') {
          this.defines.set(print.print_args.value.ident.value + '_s' ?? '', {
            type: 'asciz',
            value: define_string.value,
          });
          const define_quad_s: Define | undefined = this.defines.get(
            print.print_args.value.ident.value + '_s' ?? ''
          );
          if (define_quad_s != null) {
            let define_string_length: number = define_quad_s.value.length;
            if (define_quad_s.value.includes('\\n')) {
              define_string_length--;
            }
            appendFileSync(this.filename, '\tmov $1, %rax\n');
            appendFileSync(this.filename, '\tmov $1, %rdi\n');
            appendFileSync(
              this.filename,
              `\tlea ${print.print_args.value.ident.value + '_s'}, %rsi\n`
            );
            appendFileSync(
              this.filename,
              `\tmov $${define_string_length + 1}, %rdx\n`
            );
            appendFileSync(this.filename, '\tsyscall\n');
          }
        } else {
          console.error(
            'Identifier should be declared as define string or define quad'
          );
          process.exit(EXIT_FAILURE);
        }
      }
    } else if (print.print_args.value instanceof NodePrintArgsDefineExpr) {
      this.produce_print_args_define_expr(print.print_args.value);
    }
  }

  private produce_print_args_define_expr(
    print_args_define_expr: NodePrintArgsDefineExpr
  ): void {
    if (
      print_args_define_expr.define_expr.value instanceof NodeDefineExprIntLit
    ) {
      const int_lit: string | null =
        print_args_define_expr.define_expr.value.int_lit.value;

      if (int_lit != null) {
        const define_name: string = this.create_define();
        this.defines.set(define_name, {
          type: 'asciz',
          value: int_lit,
        });
        let define_string_length: number = int_lit.length;
        if (int_lit.includes('\\n')) {
          define_string_length--;
        }
        appendFileSync(this.filename, '\tmov $1, %rax\n');
        appendFileSync(this.filename, '\tmov $1, %rdi\n');
        appendFileSync(this.filename, `\tlea ${define_name}, %rsi\n`);
        appendFileSync(
          this.filename,
          `\tmov $${define_string_length + 1}, %rdx\n`
        );
        appendFileSync(this.filename, '\tsyscall\n');
      }
    } else if (
      print_args_define_expr.define_expr.value instanceof
      NodeDefineExprStringLit
    ) {
      const string_lit: string | null =
        print_args_define_expr.define_expr.value.string_lit.value;

      if (string_lit != null) {
        const define_name: string = this.create_define();
        this.defines.set(define_name, {
          type: 'asciz',
          value: string_lit,
        });
        let define_string_length: number = string_lit.length;
        if (string_lit.includes('\\n')) {
          define_string_length--;
        }
        appendFileSync(this.filename, '\tmov $1, %rax\n');
        appendFileSync(this.filename, '\tmov $1, %rdi\n');
        appendFileSync(this.filename, `\tlea ${define_name}, %rsi\n`);
        appendFileSync(
          this.filename,
          `\tmov $${define_string_length + 1}, %rdx\n`
        );
        appendFileSync(this.filename, '\tsyscall\n');
      }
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
    const else_label = this.create_label();
    const endif_label = this.create_label();
    appendFileSync(this.filename, '\ttest %rax, %rax\n');
    appendFileSync(this.filename, `\tjz ${else_label}\n`);
    this.produce_scope(_if.scope);
    appendFileSync(this.filename, `\tjmp ${endif_label}\n`);
    appendFileSync(this.filename, `${else_label}:\n`);
    if (_if._else != null) {
      this.produce_else(_if._else);
    }
    appendFileSync(this.filename, `${endif_label}:\n`);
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
      this.vars.size - this.scopes[this.scopes.length - 1];
    appendFileSync(this.filename, `\tadd $${pop_count * 8}, %rsp\n`);
    this.stack_size -= pop_count;
    const vars = Array.from(this.vars);
    for (let i: number = 0; i < pop_count; i++) {
      vars.pop();
    }
    this.vars = new Map(vars);
    this.scopes.pop();
  }

  private create_define(): string {
    return `define${this.define_count++}`;
  }

  private create_label(): string {
    return `label${this.label_count++}`;
  }

  private create_rodata(): void {
    appendFileSync(this.filename, '\n.section .rodata\n');
    appendFileSync(this.filename, 'newline:\t.asciz "\\n"\n');
    for (const [name, define] of this.defines.entries()) {
      if (define.type === 'quad') {
        appendFileSync(this.filename, `${name}:\t.quad ${define.value}\n`);
      } else if (define.type === 'asciz') {
        appendFileSync(this.filename, `${name}:\t.asciz "${define.value}"\n`);
      }
    }
  }

  private produce_control(control: NodeControl): void {
    if (control.value instanceof NodeIf) {
      this.produce_if(control.value);
    } else if (control.value instanceof NodeWhile) {
      const start_label: string = this.create_label();
      const end_label: string = this.create_label();
      appendFileSync(this.filename, `\t${start_label}:\n`);
      this.produce_expr(control.value.expr);
      this.pop('rax');
      appendFileSync(this.filename, '\ttest %rax, %rax\n');
      appendFileSync(this.filename, `\tjz ${end_label}\n`);
      this.produce_scope(control.value.scope);
      appendFileSync(this.filename, `\tjmp ${start_label}\n`);
      appendFileSync(this.filename, `\t${end_label}:\n`);
    } else if (control.value instanceof NodeFor) {
      console.error('Not implemented');
      process.exit(EXIT_FAILURE);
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

  public producer(): void {
    appendFileSync(
      this.filename,
      '.global _start\n\n.section .text\n_start:\n'
    );

    for (const block of this.root.blocks) {
      this.produce_block(block);
    }

    appendFileSync(this.filename, '\tmov $60, %rax\n');
    appendFileSync(this.filename, '\tmov $0, %rdi\n');
    appendFileSync(this.filename, '\tsyscall\n');
    this.create_rodata();
  }
}
