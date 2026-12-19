import { CompileError, Position } from './errors';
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

type BinExprClass = new (lhs: NodeExpr, rhs: NodeExpr) => NodeBinExpr['value'];

type AssignClass = new (ident: Token, expr: NodeExpr) => NodeAssign['value'];

const bin_exprs = new Map<TokenType, { prec: number; node: BinExprClass }>([
  [TokenType.equality, { prec: 0, node: NodeBinExprEqual }],
  [TokenType.neq, { prec: 0, node: NodeBinExprNotEqual }],
  [TokenType.lesser, { prec: 1, node: NodeBinExprLesser }],
  [TokenType.greater, { prec: 1, node: NodeBinExprGreater }],
  [TokenType.greater_equal, { prec: 1, node: NodeBinExprGreaterEqual }],
  [TokenType.lesser_equal, { prec: 1, node: NodeBinExprLesserEqual }],
  [TokenType.plus, { prec: 2, node: NodeBinExprAdd }],
  [TokenType.minus, { prec: 2, node: NodeBinExprSub }],
  [TokenType.star, { prec: 3, node: NodeBinExprMulti }],
  [TokenType.slash, { prec: 3, node: NodeBinExprDiv }],
]);

/** Operators of a compound assignment: the token before '='. */
const compound_assigns = new Map<TokenType, AssignClass>([
  [TokenType.plus, NodeAssignAdd],
  [TokenType.minus, NodeAssignSub],
  [TokenType.star, NodeAssignMulti],
  [TokenType.slash, NodeAssignDiv],
]);

export class Parser {
  private index: number = 0;
  private tokens: Token[];
  private end: Position;

  /**
   * @param {Token[]} tokens Tokens from the lexer.
   * @param {Position} end Position of the end of the source, for errors there.
   */
  public constructor(tokens: Token[], end: Position) {
    this.tokens = tokens;
    this.end = end;
  }

  private peek(ahead: number = 0): Token | null {
    const i: number = this.index + ahead;
    return i < this.tokens.length ? this.tokens[i] : null;
  }

  private peek_type(ahead: number = 0): TokenType | null {
    return this.peek(ahead)?.type ?? null;
  }

  private consume(): Token {
    return this.tokens[this.index++];
  }

  /** Position of the next token, or of the end of the source. */
  private here(): Position {
    return this.peek()?.position ?? this.end;
  }

  private error(message: string): never {
    throw new CompileError(message, this.here());
  }

  private expect(type: TokenType, message: string): Token {
    if (this.peek_type() !== type) {
      this.error(message);
    }
    return this.consume();
  }

  private required<T>(node: T | null, message: string): T {
    if (node == null) {
      this.error(message);
    }
    return node;
  }

  private parse_post(): NodePost | null {
    if (
      this.peek_type() === TokenType.plus &&
      this.peek_type(1) === TokenType.plus
    ) {
      this.consume(); // +
      this.consume(); // +
      return new NodePost(new NodeTermPostIncrement());
    } else if (
      this.peek_type() === TokenType.minus &&
      this.peek_type(1) === TokenType.minus
    ) {
      this.consume(); // -
      this.consume(); // -
      return new NodePost(new NodeTermPostDecrement());
    }
    return null;
  }

  private parse_term(): NodeTerm | null {
    if (this.peek_type() === TokenType.int_lit) {
      return new NodeTerm(new NodeTermIntLit(this.consume()));
    } else if (this.peek_type() === TokenType.ident) {
      const ident: Token = this.consume();
      const post: NodePost | null = this.parse_post();
      return new NodeTerm(new NodeTermIdent(ident, post));
    } else if (this.peek_type() === TokenType.par_open) {
      this.consume(); // (
      const expr: NodeExpr = this.required(
        this.parse_expr(),
        'expected expression',
      );
      this.expect(TokenType.par_close, "expected ')'");
      return new NodeTerm(new NodeTermParen(expr));
    } else if (
      this.peek_type() === TokenType.plus &&
      this.peek_type(1) === TokenType.plus &&
      this.peek_type(2) === TokenType.ident
    ) {
      this.consume(); // +
      this.consume(); // +
      return new NodeTerm(new NodeTermPreIncrement(this.consume()));
    } else if (
      this.peek_type() === TokenType.minus &&
      this.peek_type(1) === TokenType.minus &&
      this.peek_type(2) === TokenType.ident
    ) {
      this.consume(); // -
      this.consume(); // -
      return new NodeTerm(new NodeTermPreDecrement(this.consume()));
    }
    return null;
  }

  private parse_expr(min_prec: number = 0): NodeExpr | null {
    const lhs: NodeTerm | null = this.parse_term();
    if (lhs == null) {
      return null;
    }

    let expr: NodeExpr = new NodeExpr(lhs);

    for (;;) {
      const op_type: TokenType | null = this.peek_type();
      const op = op_type == null ? undefined : bin_exprs.get(op_type);
      if (op == null || op.prec < min_prec) {
        break;
      }
      this.consume(); // operator

      const rhs: NodeExpr = this.required(
        this.parse_expr(op.prec + 1),
        'expected expression after operator',
      );
      expr = new NodeExpr(new NodeBinExpr(new op.node(expr, rhs)));
    }

    return expr;
  }

  private parse_condition(keyword: string): NodeExpr {
    this.expect(TokenType.par_open, `expected '(' after '${keyword}'`);
    const expr: NodeExpr = this.required(
      this.parse_expr(),
      'expected expression',
    );
    this.expect(TokenType.par_close, "expected ')'");
    return expr;
  }

  private parse_if(): NodeIf {
    this.consume(); // if
    const expr: NodeExpr = this.parse_condition('if');
    const scope: NodeScope = this.required(
      this.parse_scope(),
      "expected '{' after the condition of 'if'",
    );

    let _else: NodeElse | null = null;
    if (this.peek_type() === TokenType.else) {
      this.consume(); // else
      _else = this.parse_else();
    }

    return new NodeIf(expr, scope, _else);
  }

  private parse_else(): NodeElse {
    if (this.peek_type() === TokenType.if) {
      return new NodeElse(new NodeElseIf(this.parse_if()));
    }
    const scope: NodeScope = this.required(
      this.parse_scope(),
      "expected '{' or 'if' after 'else'",
    );
    return new NodeElse(new NodeElseScope(scope));
  }

  private parse_define_expr(): NodeDefineExpr | null {
    if (this.peek_type() === TokenType.int_lit) {
      return new NodeDefineExpr(new NodeDefineExprIntLit(this.consume()));
    } else if (this.peek_type() === TokenType.string_lit) {
      return new NodeDefineExpr(new NodeDefineExprStringLit(this.consume()));
    }
    return null;
  }

  /** `ident = expr`, `ident += expr`, `ident -= expr`, `ident *= expr`, `ident /= expr` */
  private parse_assign(): NodeAssign | null {
    if (this.peek_type() !== TokenType.ident) {
      return null;
    }

    let node: AssignClass;
    let op_length: number;
    if (this.peek_type(1) === TokenType.eq) {
      node = NodeAssignSimple;
      op_length = 1;
    } else {
      const op_type: TokenType | null = this.peek_type(1);
      const compound =
        op_type == null ? undefined : compound_assigns.get(op_type);
      if (compound == null || this.peek_type(2) !== TokenType.eq) {
        return null;
      }
      node = compound;
      op_length = 2;
    }

    const ident: Token = this.consume();
    for (let i = 0; i < op_length; i++) {
      this.consume(); // operator
    }
    const expr: NodeExpr = this.required(
      this.parse_expr(),
      'expected expression',
    );
    return new NodeAssign(new node(ident, expr));
  }

  /** An assignment or an expression: what can stand as the step of a `for`. */
  private parse_simple_stmt(): NodeStmt | null {
    const assign: NodeAssign | null = this.parse_assign();
    if (assign != null) {
      return new NodeStmt(new NodeStmtAssign(assign));
    }
    const expr: NodeExpr | null = this.parse_expr();
    if (expr != null) {
      return new NodeStmt(expr);
    }
    return null;
  }

  /** `let ident = expr` or `const ident = expr` */
  private parse_declaration(): NodeStmt | null {
    const keyword_type: TokenType | null = this.peek_type();
    if (keyword_type !== TokenType.let && keyword_type !== TokenType.const) {
      return null;
    }
    const keyword: string = keyword_type === TokenType.let ? 'let' : 'const';
    this.consume(); // let or const
    const ident: Token = this.expect(
      TokenType.ident,
      `expected identifier after '${keyword}'`,
    );
    this.expect(TokenType.eq, `expected '=' after '${ident.value}'`);
    const expr: NodeExpr = this.required(
      this.parse_expr(),
      'expected expression',
    );
    return new NodeStmt(
      keyword_type === TokenType.let
        ? new NodeStmtLet(ident, expr)
        : new NodeStmtConst(ident, expr),
    );
  }

  private parse_print_args(): NodePrintArgs | null {
    const define_expr: NodeDefineExpr | null = this.parse_define_expr();
    if (define_expr != null) {
      return new NodePrintArgs(new NodePrintArgsDefineExpr(define_expr));
    } else if (this.peek_type() === TokenType.ident) {
      return new NodePrintArgs(new NodePrintArgsIdent(this.consume()));
    }
    return null;
  }

  private parse_stmt(): NodeStmt | null {
    const simple: NodeStmt | null = this.parse_simple_stmt();
    if (simple != null) {
      return simple;
    }

    const declaration: NodeStmt | null = this.parse_declaration();
    if (declaration != null) {
      return declaration;
    }

    switch (this.peek_type()) {
      case TokenType.exit: {
        this.consume(); // exit
        const expr: NodeExpr = this.parse_condition('exit');
        return new NodeStmt(new NodeStmtExit(expr));
      }
      case TokenType.define: {
        this.consume(); // define
        const ident: Token = this.expect(
          TokenType.ident,
          "expected identifier after 'define'",
        );
        this.expect(TokenType.eq, `expected '=' after '${ident.value}'`);
        const define_expr: NodeDefineExpr = this.required(
          this.parse_define_expr(),
          'expected a string or an integer literal',
        );
        return new NodeStmt(new NodeStmtDefine(ident, define_expr));
      }
      case TokenType.print:
      case TokenType.println: {
        const is_println: boolean = this.peek_type() === TokenType.println;
        const keyword: string = is_println ? 'println' : 'print';
        this.consume(); // print or println
        this.expect(TokenType.par_open, `expected '(' after '${keyword}'`);
        const print_args: NodePrintArgs = this.required(
          this.parse_print_args(),
          `expected a string, an integer or an identifier in '${keyword}'`,
        );
        this.expect(TokenType.par_close, "expected ')'");
        return new NodeStmt(
          is_println
            ? new NodeStmtPrintLn(print_args)
            : new NodeStmtPrint(print_args),
        );
      }
      default:
        return null;
    }
  }

  private parse_block(): NodeBlock | null {
    if (this.peek_type() === TokenType.curly_open) {
      return new NodeBlock(this.parse_scope() as NodeScope);
    }

    const control: NodeControl | null = this.parse_control();
    if (control != null) {
      return new NodeBlock(control);
    }

    const stmt: NodeStmt | null = this.parse_stmt();
    if (stmt == null) {
      return null;
    }
    this.expect(TokenType.semi_colon, "expected ';'");
    return new NodeBlock(stmt);
  }

  private parse_for(): NodeFor {
    this.consume(); // for
    this.expect(TokenType.par_open, "expected '(' after 'for'");

    let init: NodeStmt | null = null;
    if (this.peek_type() !== TokenType.semi_colon) {
      init = this.required(
        this.parse_declaration() ?? this.parse_simple_stmt(),
        "expected 'let', 'const', an assignment or an expression",
      );
    }
    this.expect(TokenType.semi_colon, "expected ';'");

    const expr: NodeExpr = this.required(
      this.parse_expr(),
      "expected the loop condition of 'for'",
    );
    this.expect(TokenType.semi_colon, "expected ';'");

    let step: NodeStmt | null = null;
    if (this.peek_type() !== TokenType.par_close) {
      step = this.required(
        this.parse_simple_stmt(),
        'expected an assignment or an expression',
      );
    }
    this.expect(TokenType.par_close, "expected ')'");

    const scope: NodeScope = this.required(
      this.parse_scope(),
      "expected '{' after 'for (...)'",
    );
    return new NodeFor(init, expr, step, scope);
  }

  private parse_control(): NodeControl | null {
    switch (this.peek_type()) {
      case TokenType.if:
        return new NodeControl(this.parse_if());
      case TokenType.while: {
        this.consume(); // while
        const expr: NodeExpr = this.parse_condition('while');
        const scope: NodeScope = this.required(
          this.parse_scope(),
          "expected '{' after the condition of 'while'",
        );
        return new NodeControl(new NodeWhile(expr, scope));
      }
      case TokenType.for:
        return new NodeControl(this.parse_for());
      default:
        return null;
    }
  }

  private parse_scope(): NodeScope | null {
    if (this.peek_type() !== TokenType.curly_open) {
      return null;
    }
    this.consume(); // {
    const blocks: NodeBlock[] = [];
    while (this.peek() != null && this.peek_type() !== TokenType.curly_close) {
      blocks.push(this.required(this.parse_block(), 'expected a statement'));
    }
    this.expect(TokenType.curly_close, "expected '}'");
    return new NodeScope(blocks);
  }

  public parser(): NodeProg {
    const node_prog: NodeProg = new NodeProg([]);

    while (this.peek() != null) {
      node_prog.blocks.push(
        this.required(this.parse_block(), 'expected a statement'),
      );
    }

    return node_prog;
  }
}
