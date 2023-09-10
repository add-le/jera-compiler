#include "parser.h"
#include "array.h"
#include "token.h"
#include <stdio.h>
#include <stdlib.h>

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

NodeExpr *_parse_expr() {
  if (_parser_peek(0) != NULL && _parser_peek(0)->type == int_lit) {
    NodeExpr *node_expr = (NodeExpr *)malloc(sizeof(NodeExpr));
    if (node_expr != NULL) {
      NodeExprIntLit *node_expr_int_lit =
          (NodeExprIntLit *)malloc(sizeof(NodeExprIntLit));

      if (node_expr_int_lit != NULL) {
        node_expr_int_lit->int_lit = _parser_consume();

        node_expr->utype = NODE_EXPR_INT_LIT;
        node_expr->value.int_lit = node_expr_int_lit;

        return node_expr;

      } else {
        fprintf(stderr, "Failed to allocated memory for node_expr_int_lit\n");
        exit(EXIT_FAILURE);
      }

    } else {
      fprintf(stderr, "Failed to allocated memory for node_expr\n");
      exit(EXIT_FAILURE);
    }
  } else if (_parser_peek(0) != NULL && _parser_peek(0)->type == ident) {
    NodeExpr *node_expr = (NodeExpr *)malloc(sizeof(NodeExpr));
    if (node_expr != NULL) {
      NodeExprIdent *node_expr_ident =
          (NodeExprIdent *)malloc(sizeof(NodeExprIdent));

      if (node_expr_ident != NULL) {
        node_expr_ident->ident = _parser_consume();
        node_expr->utype = NODE_EXPR_IDENT;
        node_expr->value.ident = node_expr_ident;
        return node_expr;
      } else {
        fprintf(stderr, "Failed to allocated memory for node_expr_ident\n");
        exit(EXIT_FAILURE);
      }
    } else {
      fprintf(stderr, "Failed to allocated memory for node_expr\n");
      exit(EXIT_FAILURE);
    }
  }

  else {
    return NULL;
  }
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

    node_expr = _parse_expr();
    if (node_expr != NULL) {
      NodeStmt *node_stmt = (NodeStmt *)malloc(sizeof(NodeStmt));
      if (node_stmt == NULL) {
        fprintf(stderr, "Failed to allocated memory for node_stmt\n");
        exit(EXIT_FAILURE);
      }

      node_stmt_exit->expr = node_expr;
      node_stmt->utype = NODE_STMT_EXIT;
      node_stmt->value._exit = node_stmt_exit;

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

    NodeStmtDeclare *node_stmt_declare =
        (NodeStmtDeclare *)malloc(sizeof(NodeStmtDeclare));

    if (node_stmt_declare == NULL) {
      fprintf(stderr, "Failed to allocated memory for node_stmt_declare\n");
      exit(EXIT_FAILURE);
    }

    node_stmt_declare->ident = _parser_consume();

    _parser_consume(); // =

    node_expr = _parse_expr();

    if (node_expr != NULL) {

      node_stmt_declare->expr = node_expr;

    } else {
      fprintf(stderr, "Invalid expression\n");
      exit(EXIT_FAILURE);
    }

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

    node_stmt->utype = NODE_STMT_DECLARE;
    node_stmt->value.declare = node_stmt_declare;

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
