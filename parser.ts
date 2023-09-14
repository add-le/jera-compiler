import { EXIT_FAILURE } from "./constants";
import {
  NodeBinExpr,
  NodeBinExprAdd,
  NodeBinExprDiv,
  NodeBinExprMulti,
  NodeBinExprSub,
  NodeExpr,
  NodeProg,
  NodeStmt,
  NodeStmtExit,
  NodeStmtLet,
  NodeTerm,
} from "./node";
import { Token, TokenType } from "./token";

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
      case TokenType.plus:
      case TokenType.minus:
        return 0;
      case TokenType.star:
      case TokenType.slash:
        return 1;
      default:
        return null;
    }
  }

  private parse_term(): NodeTerm | null {
    if (this.peek() != null && this.peek()?.type === TokenType.int_lit) {
      const node_term: NodeTerm = {
        value: {
          int_lit: this.consume(),
        },
      };

      return node_term;
    } else if (this.peek() != null && this.peek()?.type === TokenType.ident) {
      const node_term: NodeTerm = {
        value: {
          ident: this.consume(),
        },
      };
      return node_term;
    } else if (
      this.peek(0) != null &&
      this.peek()?.type === TokenType.par_open
    ) {
      const node_expr: NodeExpr | null = this.parse_expr();
      if (node_expr == null) {
        console.error("Expected expression");
        process.exit(EXIT_FAILURE);
      }

      if (this.peek() == null) {
        console.error("Expected ')'");
        process.exit(EXIT_FAILURE);
      }

      this.consume();
      const node_term: NodeTerm = {
        value: {
          expr: node_expr,
        },
      };

      return node_term;
    } else {
      return null;
    }
  }

  private parse_expr(min_prec: number = 0): NodeExpr | null {
    const lhs: NodeTerm | null = this.parse_term();
    if (lhs == null) {
      return null;
    }

    const expr_lhs: NodeExpr = {
      value: lhs,
    };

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
        console.error("Unable to parse expression");
        process.exit(EXIT_FAILURE);
      }

      if (op.type === TokenType.plus) {
        const node_bin_expr_add: NodeBinExprAdd = {
          lhs: structuredClone<NodeExpr>(expr_lhs),
          rhs: expr_rhs,
        };

        const node_bin_expr: NodeBinExpr = {
          value: node_bin_expr_add,
        };

        expr_lhs.value = node_bin_expr;
      } else if (op.type === TokenType.star) {
        const node_bin_expr_multi: NodeBinExprMulti = {
          lhs: structuredClone<NodeExpr>(expr_lhs),
          rhs: expr_rhs,
        };

        const node_bin_expr: NodeBinExpr = {
          value: node_bin_expr_multi,
        };

        expr_lhs.value = node_bin_expr;
      } else if (op.type === TokenType.slash) {
        const node_bin_expr_div: NodeBinExprDiv = {
          lhs: structuredClone<NodeExpr>(expr_lhs),
          rhs: expr_rhs,
        };

        const node_bin_expr: NodeBinExpr = {
          value: node_bin_expr_div,
        };

        expr_lhs.value = node_bin_expr;
      } else if (op.type === TokenType.minus) {
        const node_bin_expr_sub: NodeBinExprSub = {
          lhs: structuredClone<NodeExpr>(expr_lhs),
          rhs: expr_rhs,
        };

        const node_bin_expr: NodeBinExpr = {
          value: node_bin_expr_sub,
        };

        expr_lhs.value = node_bin_expr;
      } else {
        console.error("Unreachable");
        process.exit(EXIT_FAILURE);
      }
    }

    return expr_lhs;
  }

  private parse_stmt(tokens: Token[]): NodeStmt | null {
    if (
      this.peek() != null &&
      this.peek()?.type === TokenType.exit &&
      this.peek(1) != null &&
      this.peek(1)?.type === TokenType.par_open
    ) {
      this.consume();
      this.consume();

      const node_expr: NodeExpr | null = this.parse_expr(0);
      if (node_expr != null) {
        const node_stmt_exit: NodeStmtExit = { expr: node_expr };
        const node_stmt: NodeStmt = {
          value: node_stmt_exit,
        };

        if (
          this.peek(0) == null ||
          this.peek()?.type !== TokenType.par_close ||
          this.peek(1) == null ||
          this.peek(1)?.type !== TokenType.semi_colon
        ) {
          console.error("Missing ')' or ';'");
          process.exit(EXIT_FAILURE);
        } else {
          this.consume();
          this.consume();
        }

        return node_stmt;
      } else {
        console.error("Invalid expression");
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
      this.consume();

      const ident: Token = this.consume();
      this.consume();
      const node_expr: NodeExpr | null = this.parse_expr(0);
      if (node_expr == null) {
        console.error("Invalid expression");
        process.exit(EXIT_FAILURE);
      }

      const node_stmt_let: NodeStmtLet = {
        expr: node_expr,
        ident: ident,
      };

      if (this.peek() == null || this.peek()?.type !== TokenType.semi_colon) {
        console.error("Missing ';'");
        process.exit(EXIT_FAILURE);
      } else {
        this.consume();
      }

      const node_stmt: NodeStmt = {
        value: node_stmt_let,
      };

      return node_stmt;
    }

    return null;
  }

  public parser(): NodeProg {
    const node_prog: NodeProg = {
      stmts: [],
    };

    while (this.peek() != null) {
      const node_stmt = this.parse_stmt(this.tokens);
      if (node_stmt != null) {
        node_prog.stmts.push(node_stmt);
      } else {
        console.error("Invalid statement");
        process.exit(EXIT_FAILURE);
      }
    }

    return node_prog;
  }
}
