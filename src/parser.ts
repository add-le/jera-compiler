/* eslint-disable quotes */
/* eslint-disable indent */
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
  NodeDefineExpr,
  NodeDefineExprIntLit,
  NodeDefineExprStringLit,
  NodeElse,
  NodeElseIf,
  NodeElseScope,
  NodeExpr,
  NodeFor,
  NodeIf,
  NodePost,
  NodePrintArgs,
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
import { Token, TokenType } from './token';

export class Parser {
  private index: number = 0;
  private tokens: Token[];

  public constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  private peek(ahead: number = 0): Token | null {
    if (this.tokens.length < this.index + ahead) {
      return null;
    } else {
      return this.tokens[this.index + ahead];
    }
  }

  private consume(): Token {
    return this.tokens[this.index++];
  }

  private bin_prec(type: TokenType): number | null {
    switch (type) {
      case TokenType.equality:
      case TokenType.neq:
        return 0;
      case TokenType.lesser:
      case TokenType.greater:
      case TokenType.greater_equal:
      case TokenType.lesser_equal:
        return 1;
      case TokenType.plus:
      case TokenType.minus:
        return 2;
      case TokenType.star:
      case TokenType.slash:
        return 3;
      default:
        return null;
    }
  }

  private parse_post(): NodePost | null {
    if (
      this.peek() != null &&
      this.peek()?.type === TokenType.plus &&
      this.peek(1) != null &&
      this.peek(1)?.type === TokenType.plus
    ) {
      this.consume(); // +
      this.consume(); // +
      return new NodePost(new NodeTermPostIncrement());
    } else if (
      this.peek() != null &&
      this.peek()?.type === TokenType.minus &&
      this.peek(1) != null &&
      this.peek(1)?.type === TokenType.minus
    ) {
      this.consume(); // -
      this.consume(); // -
      return new NodePost(new NodeTermPostDecrement());
    } else {
      return null;
    }
  }

  private parse_term(): NodeTerm | null {
    if (this.peek() != null && this.peek()?.type === TokenType.int_lit) {
      const node_term: NodeTerm = new NodeTerm(
        new NodeTermIntLit(this.consume())
      );

      return node_term;
    } else if (this.peek() != null && this.peek()?.type === TokenType.ident) {
      const ident: Token = this.consume();
      const post: NodePost | null = this.parse_post();
      return new NodeTerm(new NodeTermIdent(ident, post));
    } else if (
      this.peek() != null &&
      this.peek()?.type === TokenType.par_open
    ) {
      this.consume();
      const node_expr: NodeExpr | null = this.parse_expr();
      if (node_expr == null) {
        console.error('Expected expression');
        process.exit(EXIT_FAILURE);
      }

      if (this.peek() == null || this.peek()?.type !== TokenType.par_close) {
        console.error("Expected ')'");
        process.exit(EXIT_FAILURE);
      }

      this.consume();
      const node_term: NodeTerm = new NodeTerm(new NodeTermParen(node_expr));

      return node_term;
    } else if (
      this.peek() != null &&
      this.peek()?.type === TokenType.plus &&
      this.peek(1) != null &&
      this.peek(1)?.type === TokenType.plus &&
      this.peek(2) != null &&
      this.peek(2)?.type === TokenType.ident
    ) {
      this.consume(); // +
      this.consume(); // +
      return new NodeTerm(new NodeTermPreIncrement(this.consume()));
    } else if (
      this.peek() != null &&
      this.peek()?.type === TokenType.minus &&
      this.peek(1) != null &&
      this.peek(1)?.type === TokenType.minus &&
      this.peek(2) != null &&
      this.peek(2)?.type === TokenType.ident
    ) {
      this.consume(); // -
      this.consume(); // -
      return new NodeTerm(new NodeTermPreDecrement(this.consume()));
    } else {
      return null;
    }
  }

  private parse_expr(min_prec: number = 0): NodeExpr | null {
    const lhs: NodeTerm | null = this.parse_term();
    if (lhs == null) {
      return null;
    }

    const expr_lhs: NodeExpr = new NodeExpr(lhs);

    // eslint-disable-next-line no-constant-condition
    while (true) {
      const curr_token: Token | null = this.peek();

      let prec: number | null = null;
      if (curr_token != null) {
        prec = this.bin_prec(curr_token.type);
        if (prec == null || prec < min_prec) {
          break;
        }
      } else {
        break;
      }

      const op: Token = this.consume();
      const next_min_prec = prec + 1;

      const expr_rhs: NodeExpr | null = this.parse_expr(next_min_prec);
      if (expr_rhs == null) {
        console.error('Unable to parse expression');
        process.exit(EXIT_FAILURE);
      }

      const clone = Object.assign<NodeExpr, NodeExpr>(
        Object.create(Object.getPrototypeOf(expr_lhs)),
        expr_lhs
      );

      if (op.type === TokenType.plus) {
        expr_lhs.value = new NodeBinExpr(new NodeBinExprAdd(clone, expr_rhs));
      } else if (op.type === TokenType.star) {
        expr_lhs.value = new NodeBinExpr(new NodeBinExprMulti(clone, expr_rhs));
      } else if (op.type === TokenType.slash) {
        expr_lhs.value = new NodeBinExpr(new NodeBinExprDiv(clone, expr_rhs));
      } else if (op.type === TokenType.minus) {
        expr_lhs.value = new NodeBinExpr(new NodeBinExprSub(clone, expr_rhs));
      } else if (op.type === TokenType.lesser) {
        expr_lhs.value = new NodeBinExpr(
          new NodeBinExprLesser(clone, expr_rhs)
        );
      } else if (op.type === TokenType.greater) {
        expr_lhs.value = new NodeBinExpr(
          new NodeBinExprGreater(clone, expr_rhs)
        );
      } else if (op.type === TokenType.greater_equal) {
        expr_lhs.value = new NodeBinExpr(
          new NodeBinExprGreaterEqual(clone, expr_rhs)
        );
      } else if (op.type === TokenType.lesser_equal) {
        expr_lhs.value = new NodeBinExpr(
          new NodeBinExprLesserEqual(clone, expr_rhs)
        );
      } else if (op.type === TokenType.equality) {
        expr_lhs.value = new NodeBinExpr(new NodeBinExprEqual(clone, expr_rhs));
      } else if (op.type === TokenType.neq) {
        expr_lhs.value = new NodeBinExpr(
          new NodeBinExprNotEqual(clone, expr_rhs)
        );
      } else {
        console.error('Unreachable');
        process.exit(EXIT_FAILURE);
      }
    }

    return expr_lhs;
  }

  private parse_if(): NodeIf | null {
    if (this.peek() != null && this.peek()?.type === TokenType.if) {
      this.consume(); //if
      this.try_consume(TokenType.par_open, "Expected '('");

      const expr: NodeExpr | null = this.parse_expr();
      if (expr == null) {
        console.error('Expected expression');
        process.exit(EXIT_FAILURE);
      }

      this.try_consume(TokenType.par_close, "Expected ')'");

      const scope: NodeScope | null = this.parse_scope();
      if (scope == null) {
        console.error('Invalid scope');
        process.exit(EXIT_FAILURE);
      }

      let _else: NodeElse | null = null;
      if (this.peek() != null && this.peek()?.type === TokenType.else) {
        this.consume(); // else
        _else = this.parse_else();
      }

      return new NodeIf(expr, scope, _else);
    } else {
      return null;
    }
  }

  private parse_else(): NodeElse | null {
    if (this.peek() != null && this.peek()?.type === TokenType.if) {
      const else_if: NodeIf | null = this.parse_if();
      if (else_if == null) {
        console.error('Expected if');
        process.exit(EXIT_FAILURE);
      }
      return new NodeElse(new NodeElseIf(else_if));
    } else if (
      this.peek() != null &&
      this.peek()?.type === TokenType.curly_open
    ) {
      const scope: NodeScope | null = this.parse_scope();
      if (scope == null) {
        console.error('Expected scope');
        process.exit(EXIT_FAILURE);
      }
      return new NodeElse(new NodeElseScope(scope));
    } else {
      return null;
    }
  }

  private parse_define_expr(): NodeDefineExpr | null {
    if (this.peek() != null && this.peek()?.type === TokenType.int_lit) {
      return new NodeDefineExpr(new NodeDefineExprIntLit(this.consume()));
    } else if (
      this.peek() != null &&
      this.peek()?.type === TokenType.quotation_mark &&
      this.peek(1) != null &&
      this.peek(1)?.type === TokenType.string_lit &&
      this.peek(2) != null &&
      this.peek(2)?.type === TokenType.quotation_mark
    ) {
      this.consume(); // "
      const string_lit = this.try_consume(
        TokenType.string_lit,
        "Expected 'string_lit"
      );
      this.try_consume(TokenType.quotation_mark, "Expected '\"'");
      return new NodeDefineExpr(new NodeDefineExprStringLit(string_lit));
    } else {
      return null;
    }
  }

  private parse_stmt(): NodeStmt | null {
    let node_expr: NodeExpr | null = null;
    const try_node_expr = () => {
      node_expr = this.parse_expr();
      return node_expr;
    };
    if (
      this.peek() != null &&
      this.peek()?.type === TokenType.ident &&
      ((this.peek(1) != null && this.peek(1)?.type === TokenType.eq) ||
        (this.peek(1) != null &&
          this.peek(1)?.type === TokenType.plus &&
          this.peek(2) != null &&
          this.peek(2)?.type === TokenType.eq) ||
        (this.peek(1) != null &&
          this.peek(1)?.type === TokenType.minus &&
          this.peek(2) != null &&
          this.peek(2)?.type === TokenType.eq) ||
        (this.peek(1) != null &&
          this.peek(1)?.type === TokenType.star &&
          this.peek(2) != null &&
          this.peek(2)?.type === TokenType.eq) ||
        (this.peek(1) != null &&
          this.peek(1)?.type === TokenType.slash &&
          this.peek(2) != null &&
          this.peek(2)?.type === TokenType.eq))
    ) {
      const node_assign: NodeAssign | null = this.parse_assign();
      if (node_assign == null) {
        console.error('Expected assignment');
        process.exit(EXIT_FAILURE);
      }
      return new NodeStmt(new NodeStmtAssign(node_assign));
    } else if (try_node_expr() != null) {
      if (node_expr == null) {
        console.error('Invalid expression');
        process.exit(EXIT_FAILURE);
      }
      return new NodeStmt(node_expr);
    } else if (
      this.peek() != null &&
      this.peek()?.type === TokenType.exit &&
      this.peek(1) != null &&
      this.peek(1)?.type === TokenType.par_open
    ) {
      this.consume();
      this.consume();

      const node_expr: NodeExpr | null = this.parse_expr(0);
      if (node_expr != null) {
        const node_stmt: NodeStmt = new NodeStmt(new NodeStmtExit(node_expr));
        this.try_consume(TokenType.par_close, "Expected ')");
        return node_stmt;
      } else {
        console.error('Invalid expression');
        process.exit(EXIT_FAILURE);
      }
    } else if (
      this.peek(0) != null &&
      this.peek(0)?.type === TokenType.let &&
      this.peek(1) != null &&
      this.peek(1)?.type === TokenType.ident &&
      this.peek(2) != null &&
      this.peek(2)?.type === TokenType.eq
    ) {
      this.consume(); // let
      const ident: Token = this.consume();
      this.consume(); // =
      const node_expr: NodeExpr | null = this.parse_expr(0);
      if (node_expr == null) {
        console.error('Invalid expression');
        process.exit(EXIT_FAILURE);
      }
      const node_stmt: NodeStmt = new NodeStmt(
        new NodeStmtLet(ident, node_expr)
      );

      return node_stmt;
    } else if (
      this.peek() != null &&
      this.peek()?.type === TokenType.const &&
      this.peek(1) != null &&
      this.peek(1)?.type === TokenType.ident &&
      this.peek(2) != null &&
      this.peek(2)?.type === TokenType.eq
    ) {
      this.consume(); // const
      const ident: Token = this.consume();
      this.consume(); // =
      const node_expr: NodeExpr | null = this.parse_expr();
      if (node_expr == null) {
        console.error('Invalid expression');
        process.exit(EXIT_FAILURE);
      }
      return new NodeStmt(new NodeStmtConst(ident, node_expr));
    } else if (
      this.peek() != null &&
      this.peek()?.type === TokenType.define &&
      this.peek(1) != null &&
      this.peek(1)?.type === TokenType.ident &&
      this.peek(2) != null &&
      this.peek(2)?.type === TokenType.eq
    ) {
      this.consume(); // define
      const ident: Token = this.consume();
      this.consume(); // =
      const define_expr: NodeDefineExpr | null = this.parse_define_expr();
      if (define_expr == null) {
        console.error('Invalid define expression');
        process.exit(EXIT_FAILURE);
      }

      return new NodeStmt(new NodeStmtDefine(ident, define_expr));
    } else if (
      this.peek() != null &&
      this.peek()?.type === TokenType.print &&
      this.peek(1) != null &&
      this.peek(1)?.type === TokenType.par_open
    ) {
      this.consume(); // print
      this.consume(); // (
      const print_args = this.parse_print_args();
      if (print_args == null) {
        console.error('Invalid print args');
        process.exit(EXIT_FAILURE);
      }
      this.try_consume(TokenType.par_close, "Expected ')'");
      return new NodeStmt(new NodeStmtPrint(print_args));
    } else if (
      this.peek() != null &&
      this.peek()?.type === TokenType.println &&
      this.peek(1) != null &&
      this.peek(1)?.type === TokenType.par_open
    ) {
      this.consume(); // print
      this.consume(); // (
      const print_args = this.parse_print_args();
      if (print_args == null) {
        console.error('Invalid print args');
        process.exit(EXIT_FAILURE);
      }
      this.try_consume(TokenType.par_close, "Expected ')'");
      return new NodeStmt(new NodeStmtPrintLn(print_args));
    } else {
      return null;
    }
  }

  private parse_block(): NodeBlock | null {
    if (this.peek() != null && this.peek()?.type === TokenType.curly_open) {
      const scope: NodeScope | null = this.parse_scope();
      if (scope == null) {
        console.error('Invalid scope');
        process.exit(EXIT_FAILURE);
      }
      return new NodeBlock(scope);
    } else if (
      this.peek() != null &&
      (this.peek()?.type === TokenType.if ||
        this.peek()?.type === TokenType.for ||
        this.peek()?.type === TokenType.while)
    ) {
      const control: NodeControl = this.try_parse(
        this.parse_control.bind(this),
        'Invalid control'
      );
      return new NodeBlock(control);
    } else {
      const stmt: NodeStmt | null = this.parse_stmt();
      if (stmt == null) {
        return null;
      }
      this.try_consume(TokenType.semi_colon, "Expected ';'");
      return new NodeBlock(stmt);
    }
  }

  private parse_control(): NodeControl | null {
    if (this.peek() != null && this.peek()?.type === TokenType.if) {
      const node_if: NodeIf = this.try_parse(
        this.parse_if.bind(this),
        'Invalid if'
      );
      return new NodeControl(node_if);
    } else if (this.peek() != null && this.peek()?.type === TokenType.while) {
      this.consume(); // while
      this.try_consume(TokenType.par_open, "Expected '('");
      const node_expr: NodeExpr = this.try_parse(
        this.parse_expr.bind(this),
        'Invalid expression'
      );
      this.try_consume(TokenType.par_close, "Expected ')'");
      const node_scope: NodeScope = this.try_parse(
        this.parse_scope.bind(this),
        'Invalid scope'
      );
      return new NodeControl(new NodeWhile(node_expr, node_scope));
    } else if (this.peek() != null && this.peek()?.type === TokenType.for) {
      this.consume(); // for
      this.try_consume(TokenType.par_open, "Expected '('");
      const begin_stmt: NodeStmt | null = this.parse_stmt();
      this.try_consume(TokenType.semi_colon, "Expected ';'");
      const expr = this.try_parse(
        this.parse_expr.bind(this),
        'Invalid expression'
      );
      this.try_consume(TokenType.semi_colon, "Expected ';'");
      const loop_stmt: NodeStmt | null = this.parse_stmt();
      this.try_consume(TokenType.par_close, "Expected ')'");
      const scope: NodeScope = this.try_parse(
        this.parse_scope.bind(this),
        'Invalid scope'
      );
      return new NodeControl(new NodeFor(begin_stmt, expr, loop_stmt, scope));
    } else {
      return null;
    }
  }

  private try_parse<T>(
    parse_function: () => T,
    msg: string
  ): NonNullable<T> | never {
    const parse_fn = parse_function();
    if (parse_fn == null) {
      console.error(msg);
      process.exit(EXIT_FAILURE);
    }
    return parse_fn;
  }

  private parse_assign(): NodeAssign | null {
    if (
      this.peek() != null &&
      this.peek()?.type === TokenType.ident &&
      this.peek(1) != null &&
      this.peek(1)?.type === TokenType.eq
    ) {
      const ident: Token = this.consume();
      this.consume(); // =
      const node_expr: NodeExpr | null = this.parse_expr();
      if (node_expr == null) {
        console.error('Invalid expression');
        process.exit(EXIT_FAILURE);
      }
      return new NodeAssign(new NodeAssignSimple(ident, node_expr));
    } else if (
      this.peek() != null &&
      this.peek()?.type === TokenType.ident &&
      this.peek(1) != null &&
      this.peek(1)?.type === TokenType.plus &&
      this.peek(2) != null &&
      this.peek(2)?.type === TokenType.eq
    ) {
      const ident: Token = this.consume();
      this.consume(); // +
      this.consume(); // =
      const node_expr: NodeExpr | null = this.parse_expr();
      if (node_expr == null) {
        console.error('Invalid expression');
        process.exit(EXIT_FAILURE);
      }
      return new NodeAssign(new NodeAssignAdd(ident, node_expr));
    } else if (
      this.peek() != null &&
      this.peek()?.type === TokenType.ident &&
      this.peek(1) != null &&
      this.peek(1)?.type === TokenType.minus &&
      this.peek(2) != null &&
      this.peek(2)?.type === TokenType.eq
    ) {
      const ident: Token = this.consume();
      this.consume(); // -
      this.consume(); // =
      const node_expr: NodeExpr | null = this.parse_expr();
      if (node_expr == null) {
        console.error('Invalid expression');
        process.exit(EXIT_FAILURE);
      }
      return new NodeAssign(new NodeAssignSub(ident, node_expr));
    } else if (
      this.peek() != null &&
      this.peek()?.type === TokenType.ident &&
      this.peek(1) != null &&
      this.peek(1)?.type === TokenType.star &&
      this.peek(2) != null &&
      this.peek(2)?.type === TokenType.eq
    ) {
      const ident: Token = this.consume();
      this.consume(); // *
      this.consume(); // =
      const node_expr: NodeExpr | null = this.parse_expr();
      if (node_expr == null) {
        console.error('Invalid expression');
        process.exit(EXIT_FAILURE);
      }
      return new NodeAssign(new NodeAssignMulti(ident, node_expr));
    } else if (
      this.peek() != null &&
      this.peek()?.type === TokenType.ident &&
      this.peek(1) != null &&
      this.peek(1)?.type === TokenType.slash &&
      this.peek(2) != null &&
      this.peek(2)?.type === TokenType.eq
    ) {
      const ident: Token = this.consume();
      this.consume(); // /
      this.consume(); // =
      const node_expr: NodeExpr | null = this.parse_expr();
      if (node_expr == null) {
        console.error('Invalid expression');
        process.exit(EXIT_FAILURE);
      }
      return new NodeAssign(new NodeAssignDiv(ident, node_expr));
    } else {
      return null;
    }
  }

  private parse_print_args(): NodePrintArgs | null {
    const define_expr: NodeDefineExpr | null = this.parse_define_expr();
    if (define_expr != null) {
      return new NodePrintArgs(new NodePrintArgsDefineExpr(define_expr));
    } else if (this.peek() != null && this.peek()?.type === TokenType.ident) {
      const ident = this.consume(); // ident
      return new NodePrintArgs(new NodePrintArgsIdent(ident));
    } else {
      return null;
    }
  }

  private parse_scope(): NodeScope | null {
    if (this.peek() != null && this.peek()?.type === TokenType.curly_open) {
      this.consume(); // {
      const blocks: NodeBlock[] = [];

      let block = this.parse_block();
      while (block != null) {
        blocks.push(block);
        block = this.parse_block();
      }

      this.try_consume(TokenType.curly_close, "Expected '}'");
      return new NodeScope(blocks);
    } else {
      return null;
    }
  }

  private try_consume(type: TokenType, msg: string): Token | never {
    if (this.peek() == null || this.peek()?.type !== type) {
      console.error(msg);
      process.exit(EXIT_FAILURE);
    } else {
      return this.consume();
    }
  }

  public parser(): NodeProg {
    const node_prog: NodeProg = new NodeProg([]);

    while (this.peek() != null) {
      const node_block: NodeBlock | null = this.parse_block();
      if (node_block != null) {
        node_prog.blocks.push(node_block);
      } else {
        console.error('Invalid block');
        process.exit(EXIT_FAILURE);
      }
    }

    return node_prog;
  }
}
