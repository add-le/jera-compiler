#include "parser.h"
#include "array.h"
#include "string.h"
#include "token.h"
#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>

NodeExpr *_parse_expr(int min_prec);

array *parser_tokens;
int parser_index = 0;

Token *_parser_consume() { return array_at(parser_tokens, parser_index++); }

Token *_parser_peek(int ahead) {
  if (array_length(parser_tokens) < parser_index + ahead) {
    return NULL;
  } else {
    return array_at(parser_tokens, parser_index + ahead);
  }
}

int _parser_bin_prec(TokenType type) {
  switch (type) {
  case plus:
  case minus:
    return 0;
  case star:
  case slash:
    return 1;
  default:
    return -1;
  }
}

NodeExpr *_parser_copy(NodeExpr *expr) {
  NodeExpr *node_expr = (NodeExpr *)malloc(sizeof(NodeExpr));
  if (node_expr == NULL) {
    fprintf(stderr, "Failed to allocated memory for node_expr\n");
    exit(EXIT_FAILURE);
  }

  node_expr->utype = expr->utype;
  if (expr->utype == NODE_EXPR_TERM) {
    NodeTerm *node_term = (NodeTerm *)malloc(sizeof(NodeTerm));
    if (node_term == NULL) {
      fprintf(stderr, "Failed to allocated memory for node_term\n");
      exit(EXIT_FAILURE);
    }

    node_term->utype = expr->value.term->utype;
    if (expr->value.term->utype == NODE_TERM_IDENT) {
      Token *token = (Token *)malloc(sizeof(Token));
      if (token == NULL) {
        fprintf(stderr, "Failed to allocated memory for token\n");
        exit(EXIT_FAILURE);
      }
      token->type = expr->value.term->value.ident->ident->type;
      strcpy(token->value, expr->value.term->value.ident->ident->value);

      NodeTermIdent *node_term_ident =
          (NodeTermIdent *)malloc(sizeof(NodeTermIdent));
      if (node_term_ident == NULL) {
        fprintf(stderr, "Failed to allocated memory for node_term_ident\n");
        exit(EXIT_FAILURE);
      }
      node_term_ident->ident = token;
      node_term->value.ident = node_term_ident;
      node_expr->value.term = node_term;
    } else if (expr->value.term->utype == NODE_TERM_INT_LIT) {
      Token *token = (Token *)malloc(sizeof(Token));
      if (token == NULL) {
        fprintf(stderr, "Failed to allocated memory for token\n");
        exit(EXIT_FAILURE);
      }
      token->type = expr->value.term->value.int_lit->int_lit->type;
      strcpy(token->value, expr->value.term->value.int_lit->int_lit->value);

      NodeTermIntLit *node_term_int_lit =
          (NodeTermIntLit *)malloc(sizeof(NodeTermIntLit));
      if (node_term_int_lit == NULL) {
        fprintf(stderr, "Failed to allocated memory for node_term_int_lit\n");
        exit(EXIT_FAILURE);
      }
      node_term_int_lit->int_lit = token;
      node_term->value.int_lit = node_term_int_lit;
      node_expr->value.term = node_term;
    } else if (expr->value.term->utype == NODE_TERM_PAREN) {
      NodeExpr *sub_copy = _parser_copy(expr->value.term->value.paren->expr);
      if (sub_copy == NULL) {
        fprintf(stderr, "Failed to copy sub_copy\n");
        exit(EXIT_FAILURE);
      }
      NodeTermParen *node_term_paren =
          (NodeTermParen *)malloc(sizeof(NodeTermParen));
      if (node_term_paren == NULL) {
        fprintf(stderr, "Failed to allocated memory for node_term_paren\n");
        exit(EXIT_FAILURE);
      }
      node_term_paren->expr = sub_copy;
      node_term->value.paren = node_term_paren;
      node_expr->value.term = node_term;
    }

  } else if (expr->utype == NODE_EXPR_BIN_EXPR) {
    NodeBinExpr *node_bin_expr = (NodeBinExpr *)malloc(sizeof(NodeBinExpr));
    if (node_bin_expr == NULL) {
      fprintf(stderr, "Failed to allocated memory for node_bin_expr\n");
      exit(EXIT_FAILURE);
    }

    node_bin_expr->utype = expr->value.bin_expr->utype;
    if (expr->value.bin_expr->utype == NODE_BIN_EXPR_BIN_EXPR_ADD) {
      node_bin_expr->value.bin_expr_add->lhs =
          _parser_copy(expr->value.bin_expr->value.bin_expr_add->lhs);
      node_bin_expr->value.bin_expr_add->rhs =
          _parser_copy(expr->value.bin_expr->value.bin_expr_add->rhs);
    } else if (expr->value.bin_expr->utype == NODE_BIN_EXPR_BIN_EXPR_SUB) {
      node_bin_expr->value.bin_expr_sub->lhs =
          _parser_copy(expr->value.bin_expr->value.bin_expr_sub->lhs);
      node_bin_expr->value.bin_expr_sub->rhs =
          _parser_copy(expr->value.bin_expr->value.bin_expr_sub->rhs);
    } else if (expr->value.bin_expr->utype == NODE_BIN_EXPR_BIN_EXPR_MULTI) {
      node_bin_expr->value.bin_expr_multi->lhs =
          _parser_copy(expr->value.bin_expr->value.bin_expr_multi->lhs);
      node_bin_expr->value.bin_expr_multi->rhs =
          _parser_copy(expr->value.bin_expr->value.bin_expr_multi->rhs);
    } else if (expr->value.bin_expr->utype == NODE_BIN_EXPR_BIN_EXPR_DIV) {
      node_bin_expr->value.bin_expr_div->lhs =
          _parser_copy(expr->value.bin_expr->value.bin_expr_div->lhs);
      node_bin_expr->value.bin_expr_div->rhs =
          _parser_copy(expr->value.bin_expr->value.bin_expr_div->rhs);
    }
  }

  printf("logget 11 %p\n", node_expr);

  return node_expr;
}

NodeTerm *_parse_term() {
  if (_parser_peek(0) != NULL && _parser_peek(0)->type == int_lit) {
    NodeTerm *node_term = (NodeTerm *)malloc(sizeof(NodeTerm));
    if (node_term == NULL) {
      fprintf(stderr, "Failed to allocated memory for node_term\n");
      exit(EXIT_FAILURE);
    }

    NodeTermIntLit *node_term_int_lit =
        (NodeTermIntLit *)malloc(sizeof(NodeTermIntLit));
    if (node_term_int_lit == NULL) {
      fprintf(stderr, "Failed to allocated memory for node_term\n");
      exit(EXIT_FAILURE);
    }

    node_term->utype = NODE_TERM_INT_LIT;
    node_term_int_lit->int_lit = _parser_consume(); // int_lit
    node_term->value.int_lit = node_term_int_lit;
    return node_term;
  } else if (_parser_peek(0) != NULL && _parser_peek(0)->type == ident) {
    NodeTerm *node_term = (NodeTerm *)malloc(sizeof(NodeTerm));
    if (node_term == NULL) {
      fprintf(stderr, "Failed to allocated memory for node_term\n");
      exit(EXIT_FAILURE);
    }
    node_term->utype = NODE_TERM_IDENT;
    node_term->value.ident->ident = _parser_consume(); // ident
    return node_term;
  } else if (_parser_peek(0) != NULL && _parser_peek(0)->type == par_open) {
    NodeExpr *node_expr = _parse_expr(0);
    if (node_expr == NULL) {
      fprintf(stderr, "Expected expression\n");
      exit(EXIT_FAILURE);
    }
    if (_parser_peek(0) == NULL) {
      fprintf(stderr, "Expected ')'\n");
      exit(EXIT_FAILURE);
    }
    _parser_consume(); // )
    NodeTermParen *node_term_paren =
        (NodeTermParen *)malloc(sizeof(NodeTermParen));
    if (node_term_paren == NULL) {
      fprintf(stderr, "Failed to allocated memory for node_term_paren\n");
      exit(EXIT_FAILURE);
    }
    node_term_paren->expr = node_expr;
    NodeTerm *node_term = (NodeTerm *)malloc(sizeof(NodeTerm));
    if (node_term == NULL) {
      fprintf(stderr, "Failed to allocated memory for node_term\n");
      exit(EXIT_FAILURE);
    }
    node_term->utype = NODE_TERM_PAREN;
    node_term->value.paren = node_term_paren;
    return node_term;
  } else {
    return NULL;
  }
}

NodeExpr *_parse_expr(int min_prec) {

  puts("la");

  NodeTerm *lhs = _parse_term();
  if (lhs == NULL) {
    return NULL;
  }

  printf("lhs %s \n", lhs->value.int_lit->int_lit->value);

  NodeExpr *expr_lhs = (NodeExpr *)malloc(sizeof(NodeExpr));
  if (expr_lhs == NULL) {
    fprintf(stderr, "Failed to allocated memory for expr_lhs\n");
    exit(EXIT_FAILURE);
  }

  expr_lhs->utype = NODE_EXPR_TERM;
  expr_lhs->value.term = lhs;

  puts("la 2");

  while (true) {
    Token *curr_token = _parser_peek(0);

    printf("token ici %d %s\n", curr_token->type, curr_token->value);

    int prec = -1;
    if (curr_token != NULL) {
      prec = _parser_bin_prec(curr_token->type);
      if (prec == -1 || prec < min_prec) {
        break;
      }
    } else {
      break;
    }

    printf("token %d\n", _parser_bin_prec(curr_token->type));

    Token *op = _parser_consume();
    int next_min_prec = prec + 1;

    puts("ici");
    NodeExpr *expr_rhs = _parse_expr(next_min_prec);

    printf("rhs %s \n", expr_rhs->value.bin_expr->value.bin_expr_add->lhs->value
                            .term->value.int_lit->int_lit->value);

    if (expr_rhs == NULL) {
      fprintf(stderr, "Unable to parse expression\n");
      exit(EXIT_FAILURE);
    }

    printf("expr rhs %p \n", expr_rhs);

    NodeBinExpr *expr = (NodeBinExpr *)malloc(sizeof(NodeBinExpr));
    if (expr == NULL) {
      fprintf(stderr, "Failed to allocated memory for expr\n");
      exit(EXIT_FAILURE);
    }
    NodeExpr *expr_lhs2 = NULL;
    if (op->type == plus) {
      puts("une fois");
      NodeBinExprAdd *add = (NodeBinExprAdd *)malloc(sizeof(NodeBinExprAdd));
      if (add == NULL) {
        fprintf(stderr, "Failed to allocated memory for add\n");
        exit(EXIT_FAILURE);
      }

      printf("rhs III %s \n", expr_rhs->value.bin_expr->value.bin_expr_add->lhs
                                  ->value.term->value.int_lit->int_lit->value);

      // expr_lhs2 = _parser_copy(expr_lhs);
      expr_lhs2 = expr_lhs;

      printf("rhs IV %s \n", expr_rhs->value.bin_expr->value.bin_expr_add->lhs
                                 ->value.term->value.int_lit->int_lit->value);

      if (expr_lhs2 == NULL) {
        fprintf(stderr, "Failed to copy expr_lhs\n");
        exit(EXIT_FAILURE);
      }

      puts("ratee");

      add->lhs = expr_lhs2;
      add->rhs = expr_rhs;

      printf("rhs II %s \n", add->rhs->value.bin_expr->value.bin_expr_add->lhs
                                 ->value.term->value.int_lit->int_lit->value);

      expr->utype = NODE_BIN_EXPR_BIN_EXPR_ADD;
      expr->value.bin_expr_add = add;
    } else if (op->type == star) {
      NodeBinExprMulti *multi =
          (NodeBinExprMulti *)malloc(sizeof(NodeBinExprMulti));
      if (multi == NULL) {
        fprintf(stderr, "Failed to allocated memory for multi\n");
        exit(EXIT_FAILURE);
      }
      expr_lhs2->utype = expr_lhs->utype;
      expr_lhs2->value.bin_expr = expr_lhs->value.bin_expr;
      multi->lhs = expr_lhs2;
      multi->rhs = expr_rhs;
      expr->utype = NODE_BIN_EXPR_BIN_EXPR_MULTI;
      expr->value.bin_expr_multi = multi;
    } else if (op->type == minus) {
      NodeBinExprSub *sub = (NodeBinExprSub *)malloc(sizeof(NodeBinExprSub));
      if (sub == NULL) {
        fprintf(stderr, "Failed to allocated memory for sub\n");
        exit(EXIT_FAILURE);
      }
      expr_lhs2->utype = expr_lhs->utype;
      expr_lhs2->value.bin_expr = expr_lhs->value.bin_expr;
      sub->lhs = expr_lhs2;
      sub->rhs = expr_rhs;
      expr->utype = NODE_BIN_EXPR_BIN_EXPR_SUB;
      expr->value.bin_expr_sub = sub;
    } else if (op->type == slash) {
      NodeBinExprDiv *div = (NodeBinExprDiv *)malloc(sizeof(NodeBinExprDiv));
      if (div == NULL) {
        fprintf(stderr, "Failed to allocated memory for div\n");
        exit(EXIT_FAILURE);
      }
      expr_lhs2->utype = expr_lhs->utype;
      expr_lhs2->value.bin_expr = expr_lhs->value.bin_expr;
      div->lhs = expr_lhs2;
      div->rhs = expr_rhs;
      expr->utype = NODE_BIN_EXPR_BIN_EXPR_DIV;
      expr->value.bin_expr_div = div;
    } else {
      fprintf(stderr, "Unreachable\n");
      exit(EXIT_FAILURE);
    }

    expr_lhs->utype = NODE_EXPR_BIN_EXPR;
    expr_lhs->value.bin_expr = expr;
  }

  // printf(
  //     "finto %s %p \n",
  //     expr_lhs->value.bin_expr->value.bin_expr_add->lhs->value.term->value
  //         .int_lit->int_lit->value,
  //     expr_lhs->value.bin_expr->value.bin_expr_add->rhs->value.bin_expr->value
  //         .bin_expr_add->lhs->value.term->value.int_lit->int_lit->value);
  puts("fin");

  return expr_lhs;
}

NodeStmt *_parse_stmt(array *tokens) {
  NodeExpr *node_expr = NULL;

  if (_parser_peek(0) != NULL && _parser_peek(0)->type == _exit &&
      _parser_peek(1) != NULL && _parser_peek(1)->type == par_open) {
    _parser_consume(); // represents 'exit'
    _parser_consume(); // represents '('

    NodeStmtExit *node_stmt_exit = (NodeStmtExit *)malloc(sizeof(NodeStmtExit));
    if (node_stmt_exit == NULL) {
      fprintf(stderr, "Failed to allocated memory for node_stmt_exit\n");
      exit(EXIT_FAILURE);
    }
    node_expr = _parse_expr(0);
    if (node_expr != NULL) {
      NodeStmt *node_stmt = (NodeStmt *)malloc(sizeof(NodeStmt));
      if (node_stmt == NULL) {
        fprintf(stderr, "Failed to allocated memory for node_stmt\n");
        exit(EXIT_FAILURE);
      }

      node_stmt_exit->expr = node_expr;
      node_stmt->utype = NODE_STMT_EXIT;
      node_stmt->value.exit = node_stmt_exit;

      if (_parser_peek(0) == NULL || _parser_peek(0)->type != par_close ||
          _parser_peek(1) == NULL || _parser_peek(1)->type != semi_colon) {
        fprintf(stderr, "Missing ')' or ';'\n");
        exit(EXIT_FAILURE);
      } else {
        _parser_consume(); // represents ')'
        _parser_consume(); // represents ';'
      }

      return node_stmt;
    } else {
      fprintf(stderr, "Invalid expression\n");
      exit(EXIT_FAILURE);
    }

  } else if (_parser_peek(0) != NULL && _parser_peek(0)->type == let &&
             _parser_peek(1) != NULL && _parser_peek(1)->type == ident &&
             _parser_peek(2) != NULL && _parser_peek(2)->type == eq) {

    _parser_consume(); // let

    NodeStmtLet *node_stmt_let = (NodeStmtLet *)malloc(sizeof(NodeStmtLet));

    if (node_stmt_let == NULL) {
      fprintf(stderr, "Failed to allocated memory for node_stmt_declare\n");
      exit(EXIT_FAILURE);
    }

    node_stmt_let->ident = _parser_consume();
    _parser_consume(); // =

    node_expr = _parse_expr(0);
    if (node_expr == NULL) {
      fprintf(stderr, "Invalid expression\n");
      exit(EXIT_FAILURE);
    }

    node_stmt_let->expr = node_expr;
    if (_parser_peek(0) == NULL || _parser_peek(0)->type != semi_colon) {
      fprintf(stderr, "Missing ';'\n");
      exit(EXIT_FAILURE);
    } else {
      _parser_consume();
    }

    NodeStmt *node_stmt = (NodeStmt *)malloc(sizeof(NodeStmt));
    if (node_stmt == NULL) {
      fprintf(stderr, "Failed to allocated memory for node_stmt\n");
      exit(EXIT_FAILURE);
    }

    node_stmt->utype = NODE_STMT_LET;
    node_stmt->value.let = node_stmt_let;

    return node_stmt;
  }

  return NULL;
}

NodeProg *parser(array *tokens) {

  parser_tokens = tokens;
  parser_index = 0;

  NodeProg *node_prog = (NodeProg *)malloc(sizeof(NodeProg));
  if (node_prog == NULL) {
    fprintf(stderr, "Failed to allocated memory for node_prog\n");
    exit(EXIT_FAILURE);
  }

  array *node_stmts = (array *)malloc(sizeof(array));
  if (node_stmts == NULL) {
    fprintf(stderr, "Failed to allocated memory for node_stmts\n");
    exit(EXIT_FAILURE);
  }
  node_prog->stmts = node_stmts;
  array_init(node_prog->stmts);

  NodeStmt *node_stmt;

  while (_parser_peek(0) != NULL) {
    node_stmt = _parse_stmt(tokens);
    if (node_stmt != NULL) {
      array_push(node_prog->stmts, node_stmt);
    } else {
      fprintf(stderr, "Invalid statement\n");
      exit(EXIT_FAILURE);
    }
  }

  return node_prog;
}
