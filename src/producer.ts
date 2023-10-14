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
  private writeStream: NodeJS.WritableStream;

  /**
   *
   * @param {NodeProg} root
   * @param {number} writeStream Write stream where to output the generated assembly.
   */
  public constructor(root: NodeProg, writeStream: NodeJS.WritableStream) {
    this.root = root;
    this.vars = new Map();
    this.defines = new Map();
    this.writeStream = writeStream;
  }

  private pop(reg: string): void {
    this.writeStream.write(`\tpop %${reg}\n`);
    this.stack_size--;
  }

  private push(reg: string): void {
    this.writeStream.write(`\tpush %${reg}\n`);
    this.stack_size++;
  }

  private produce_term(term: NodeTerm): void {
    if (term.value instanceof NodeTermIntLit) {
      this.writeStream.write(`\tmov $${term.value.int_lit.value}, %rax\n`);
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
        this.writeStream.write(
          `\tmov ${
            (this.stack_size - 1 - curr_var.stack_location) * 8
          }(%rsp), %rax\n`
        );
        this.push('rax');
        if (term.value.post != null) {
          if (term.value.post.value instanceof NodeTermPostIncrement) {
            this.writeStream.write(
              `\tincq ${
                (this.stack_size - 1 - curr_var.stack_location) * 8
              }(%rsp)\n`
            );
          } else if (term.value.post.value instanceof NodeTermPostDecrement) {
            this.writeStream.write(
              `\tdecq ${
                (this.stack_size - 1 - curr_var.stack_location) * 8
              }(%rsp)\n`
            );
          }
        }
      } else if (curr_define != null) {
        this.writeStream.write(`\tmov ${term.value.ident.value}, %rax\n`);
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
        this.writeStream.write(
          `\tincq ${
            (this.stack_size - 1 - curr_var.stack_location) * 8
          }(%rsp)\n`
        );
        this.writeStream.write(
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
        this.writeStream.write(
          `\tdecq ${
            (this.stack_size - 1 - curr_var.stack_location) * 8
          }(%rsp)\n`
        );
        this.writeStream.write(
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
      this.writeStream.write('\tadd %rax, %rbx\n');
      this.push('rbx');
    } else if (bin_expr.value instanceof NodeBinExprSub) {
      this.produce_expr(bin_expr.value.rhs);
      this.produce_expr(bin_expr.value.lhs);
      this.pop('rax');
      this.pop('rbx');
      this.writeStream.write('\tsub %rbx, %rax\n');
      this.push('rax');
    } else if (bin_expr.value instanceof NodeBinExprDiv) {
      this.produce_expr(bin_expr.value.rhs);
      this.produce_expr(bin_expr.value.lhs);
      this.pop('rax');
      this.pop('rbx');
      this.writeStream.write('\tmov $0, %rdx\n');
      this.writeStream.write('\tdivq %rbx\n');
      this.push('rax');
    } else if (bin_expr.value instanceof NodeBinExprMulti) {
      this.produce_expr(bin_expr.value.rhs);
      this.produce_expr(bin_expr.value.lhs);
      this.pop('rax');
      this.pop('rbx');
      this.writeStream.write('\tmulq %rbx\n');
      this.push('rax');
    } else if (bin_expr.value instanceof NodeBinExprGreater) {
      this.produce_expr(bin_expr.value.rhs);
      this.produce_expr(bin_expr.value.lhs);
      this.pop('rax');
      this.pop('rbx');
      this.writeStream.write('\tcmp %rbx, %rax\n');
      this.writeStream.write('\tmov $1, %rax\n');
      this.writeStream.write('\tmov $0, %rbx\n');
      this.writeStream.write('\tcmovbe %rbx, %rax\n');
      this.push('rax');
    } else if (bin_expr.value instanceof NodeBinExprLesser) {
      this.produce_expr(bin_expr.value.rhs);
      this.produce_expr(bin_expr.value.lhs);
      this.pop('rax');
      this.pop('rbx');
      this.writeStream.write('\tcmp %rbx, %rax\n');
      this.writeStream.write('\tmov $1, %rax\n');
      this.writeStream.write('\tmov $0, %rbx\n');
      this.writeStream.write('\tcmovae %rbx, %rax\n');
      this.push('rax');
    } else if (bin_expr.value instanceof NodeBinExprGreaterEqual) {
      this.produce_expr(bin_expr.value.rhs);
      this.produce_expr(bin_expr.value.lhs);
      this.pop('rax');
      this.pop('rbx');
      this.writeStream.write('\tcmp %rbx, %rax\n');
      this.writeStream.write('\tmov $1, %rax\n');
      this.writeStream.write('\tmov $0, %rbx\n');
      this.writeStream.write('\tcmovb %rbx, %rax\n');
      this.push('rax');
    } else if (bin_expr.value instanceof NodeBinExprLesserEqual) {
      this.produce_expr(bin_expr.value.rhs);
      this.produce_expr(bin_expr.value.lhs);
      this.pop('rax');
      this.pop('rbx');
      this.writeStream.write('\tcmp %rbx, %rax\n');
      this.writeStream.write('\tmov $1, %rax\n');
      this.writeStream.write('\tmov $0, %rbx\n');
      this.writeStream.write('\tcmova %rbx, %rax\n');
      this.push('rax');
    } else if (bin_expr.value instanceof NodeBinExprEqual) {
      this.produce_expr(bin_expr.value.rhs);
      this.produce_expr(bin_expr.value.lhs);
      this.pop('rax');
      this.pop('rbx');
      this.writeStream.write('\tcmp %rbx, %rax\n');
      this.writeStream.write('\tmov $0, %rax\n');
      this.writeStream.write('\tmov $1, %rbx\n');
      this.writeStream.write('\tcmove %rbx, %rax\n');
      this.push('rax');
    } else if (bin_expr.value instanceof NodeBinExprNotEqual) {
      this.produce_expr(bin_expr.value.rhs);
      this.produce_expr(bin_expr.value.lhs);
      this.pop('rax');
      this.pop('rbx');
      this.writeStream.write('\tcmp %rbx, %rax\n');
      this.writeStream.write('\tmov $1, %rax\n');
      this.writeStream.write('\tmov $0, %rbx\n');
      this.writeStream.write('\tcmove %rbx, %rax\n');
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
      this.writeStream.write('\tmov $60, %rax\n');
      this.pop('rdi');
      this.writeStream.write('\tsyscall\n');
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
      this.writeStream.write('\tmov $1, %rax\n');
      this.writeStream.write('\tmov $1, %rdi\n');
      this.writeStream.write('\tlea newline, %rsi\n');
      this.writeStream.write('\tmov $2, %rdx\n');
      this.writeStream.write('\tsyscall\n');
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
        this.writeStream.write(`\tmov %rax, ${stack_diff}(%rsp)\n`);
      } else if (assign.value instanceof NodeAssignAdd) {
        this.writeStream.write(`\tadd %rax, ${stack_diff}(%rsp)\n`);
      } else if (assign.value instanceof NodeAssignSub) {
        this.writeStream.write(`\tsub %rax, ${stack_diff}(%rsp)\n`);
      } else if (assign.value instanceof NodeAssignMulti) {
        this.writeStream.write(`\tmulq ${stack_diff}(%rsp)\n`);
        this.writeStream.write(`\tmov %rax, ${stack_diff}(%rsp)\n`);
      } else if (assign.value instanceof NodeAssignDiv) {
        this.writeStream.write(`\txchg %rax, ${stack_diff}(%rsp)\n`);
        this.writeStream.write('\tmov $0, %rdx\n');
        this.writeStream.write(`\tdivq ${stack_diff}(%rsp)\n`);
        this.writeStream.write(`\tmov %rax, ${stack_diff}(%rsp)\n`);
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
      this.writeStream.write(
        `\tmov ${
          (this.stack_size - 1 - curr_var.stack_location) * 8
        }(%rsp), %rdi\n`
      );
      this.writeStream.write('\tcall io.print\n');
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
          this.writeStream.write('\tmov $1, %rax\n');
          this.writeStream.write('\tmov $1, %rdi\n');
          this.writeStream.write(
            `\tlea ${print.print_args.value.ident.value + '_'}, %rsi\n`
          );
          this.writeStream.write(`\tmov $${define_string_length + 1}, %rdx\n`);
          this.writeStream.write('\tsyscall\n');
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
            this.writeStream.write('\tmov $1, %rax\n');
            this.writeStream.write('\tmov $1, %rdi\n');
            this.writeStream.write(
              `\tlea ${print.print_args.value.ident.value + '_s'}, %rsi\n`
            );
            this.writeStream.write(
              `\tmov $${define_string_length + 1}, %rdx\n`
            );
            this.writeStream.write('\tsyscall\n');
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
        this.writeStream.write('\tmov $1, %rax\n');
        this.writeStream.write('\tmov $1, %rdi\n');
        this.writeStream.write(`\tlea ${define_name}, %rsi\n`);
        this.writeStream.write(`\tmov $${define_string_length + 1}, %rdx\n`);
        this.writeStream.write('\tsyscall\n');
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
        this.writeStream.write('\tmov $1, %rax\n');
        this.writeStream.write('\tmov $1, %rdi\n');
        this.writeStream.write(`\tlea ${define_name}, %rsi\n`);
        this.writeStream.write(`\tmov $${define_string_length + 1}, %rdx\n`);
        this.writeStream.write('\tsyscall\n');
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
    this.writeStream.write('\ttest %rax, %rax\n');
    this.writeStream.write(`\tjz ${else_label}\n`);
    this.produce_scope(_if.scope);
    this.writeStream.write(`\tjmp ${endif_label}\n`);
    this.writeStream.write(`${else_label}:\n`);
    if (_if._else != null) {
      this.produce_else(_if._else);
    }
    this.writeStream.write(`${endif_label}:\n`);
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
    this.writeStream.write(`\tadd $${pop_count * 8}, %rsp\n`);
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
    this.writeStream.write('\n.section .rodata\n');
    this.writeStream.write('newline:\t.asciz "\\n"\n');
    for (const [name, define] of this.defines.entries()) {
      if (define.type === 'quad') {
        this.writeStream.write(`${name}:\t.quad ${define.value}\n`);
      } else if (define.type === 'asciz') {
        this.writeStream.write(`${name}:\t.asciz "${define.value}"\n`);
      }
    }
  }

  private produce_control(control: NodeControl): void {
    if (control.value instanceof NodeIf) {
      this.produce_if(control.value);
    } else if (control.value instanceof NodeWhile) {
      const start_label: string = this.create_label();
      const end_label: string = this.create_label();
      this.writeStream.write(`\t${start_label}:\n`);
      this.produce_expr(control.value.expr);
      this.pop('rax');
      this.writeStream.write('\ttest %rax, %rax\n');
      this.writeStream.write(`\tjz ${end_label}\n`);
      this.produce_scope(control.value.scope);
      this.writeStream.write(`\tjmp ${start_label}\n`);
      this.writeStream.write(`\t${end_label}:\n`);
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
    this.writeStream.write('.global _start\n\n.section .text\n_start:\n');

    for (const block of this.root.blocks) {
      this.produce_block(block);
    }

    this.writeStream.write('\tmov $60, %rax\n');
    this.writeStream.write('\tmov $0, %rdi\n');
    this.writeStream.write('\tsyscall\n');
    this.create_rodata();

    this.writeStream.end();
  }
}
