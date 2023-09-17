import { appendFileSync } from 'node:fs';
import { EXIT_FAILURE } from './constants';
import {
  NodeBinExpr,
  NodeBinExprAdd,
  NodeBinExprDiv,
  NodeBinExprMulti,
  NodeBinExprSub,
  NodeExpr,
  NodeProg,
  NodeScope,
  NodeStmt,
  NodeStmtExit,
  NodeStmtIf,
  NodeStmtLet,
  NodeTerm,
  NodeTermIdent,
  NodeTermIntLit,
  NodeTermParen,
} from './node';

type Var = {
  stack_location: number;
};

export class Producer {
  private root: NodeProg;
  private vars: Map<string, Var>;
  private stack_size: number = 0;
  private label_count: number = 0;
  private scopes: number[] = [];

  public constructor(root: NodeProg) {
    this.root = root;
    this.vars = new Map();
  }

  private pop(reg: string): void {
    appendFileSync('jera.s', `\tpop %${reg}\n`);
    this.stack_size--;
  }

  private push(reg: string): void {
    appendFileSync('jera.s', `\tpush %${reg}\n`);
    this.stack_size++;
  }

  private produce_term(term: NodeTerm): void {
    if (term.value instanceof NodeTermIntLit) {
      appendFileSync('jera.s', `\tmov $${term.value.int_lit.value}, %rax\n`);
      this.push('rax');
    } else if (term.value instanceof NodeTermIdent) {
      const curr_var: Var | undefined = this.vars.get(
        term.value.ident.value ?? ''
      );
      if (curr_var == null) {
        console.error(`Invalid identifier ${term.value.ident.value}`);
        process.exit(EXIT_FAILURE);
      }
      appendFileSync(
        'jera.s',
        `\tmov ${
          (this.stack_size - 1 - curr_var.stack_location) * 8
        }(%rsp), %rax\n`
      );
      this.push('rax');
    } else if (term.value instanceof NodeTermParen) {
      this.produce_expr(term.value.expr);
    }
  }

  private produce_bin_expr(bin_expr: NodeBinExpr): void {
    if (bin_expr.value instanceof NodeBinExprAdd) {
      this.produce_expr(bin_expr.value.rhs);
      this.produce_expr(bin_expr.value.lhs);
      this.pop('rax');
      this.pop('rbx');
      appendFileSync('jera.s', '\tadd %rax, %rbx\n');
      this.push('rbx');
    } else if (bin_expr.value instanceof NodeBinExprSub) {
      this.produce_expr(bin_expr.value.rhs);
      this.produce_expr(bin_expr.value.lhs);
      this.pop('rax');
      this.pop('rbx');
      appendFileSync('jera.s', '\tsub %rbx, %rax\n');
      this.push('rax');
    } else if (bin_expr.value instanceof NodeBinExprDiv) {
      this.produce_expr(bin_expr.value.rhs);
      this.produce_expr(bin_expr.value.lhs);
      this.pop('rax');
      this.pop('rbx');
      appendFileSync('jera.s', '\tdivq %rbx\n');
      this.push('rax');
    } else if (bin_expr.value instanceof NodeBinExprMulti) {
      this.produce_expr(bin_expr.value.rhs);
      this.produce_expr(bin_expr.value.lhs);
      this.pop('rax');
      this.pop('rbx');
      appendFileSync('jera.s', '\tmulq %rbx\n');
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
      appendFileSync('jera.s', '\tmov $60, %rax\n');
      this.pop('rdi');
      appendFileSync('jera.s', '\tsyscall\n');
    } else if (stmt.value instanceof NodeStmtLet) {
      if (this.vars.has(stmt.value.ident.value ?? '')) {
        console.error(
          `Identifier already declared '${stmt.value.ident.value}'`
        );
        process.exit(EXIT_FAILURE);
      } else {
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
      }
    } else if (stmt.value instanceof NodeScope) {
      this.produce_scope(stmt.value);
    } else if (stmt.value instanceof NodeStmtIf) {
      this.produce_expr(stmt.value.expr);
      this.pop('rax');
      const label = this.create_label();
      appendFileSync('jera.s', '\ttest %rax, %rax\n');
      appendFileSync('jera.s', `\tjz ${label}\n`);
      this.produce_scope(stmt.value.scope);
      appendFileSync('jera.s', `${label}:\n`);
    }
  }

  private produce_scope(scope: NodeScope): void {
    this.begin_scope();
    for (const statement of scope.stmts) {
      this.produce_stmt(statement);
    }
    this.end_scope();
  }

  private begin_scope(): void {
    this.scopes.push(this.vars.size);
  }

  private end_scope(): void {
    const pop_count: number = this.vars.size - this.scopes.length;
    appendFileSync('jera.s', `\tadd $${pop_count * 8}, %rsp\n`);
    this.stack_size -= pop_count;
    const vars = Array.from(this.vars);
    for (let i: number = 0; i < pop_count; i++) {
      vars.pop();
    }
    this.vars = new Map(vars);
    this.scopes.pop();
  }

  private create_label(): string {
    return `label${this.label_count++}`;
  }

  public producer(): void {
    appendFileSync('jera.s', '.global _start\n\n_start:\n');

    for (const stmt of this.root.stmts) {
      this.produce_stmt(stmt);
    }

    appendFileSync('jera.s', '\tmov $60, %rax\n');
    appendFileSync('jera.s', '\tmov $0, %rdi\n');
    appendFileSync('jera.s', '\tsyscall\n');
  }
}
