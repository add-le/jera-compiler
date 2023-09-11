#include "parser.h"
#include "array.h"
#include "token.h"
#include <stdio.h>
#include <stdlib.h>

NodeExpr *_parse_expr();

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

NodeTerm *_parse_term() {
  if (_parser_peek(0) != NULL && _parser_peek(0)->type == int_lit) {
    NodeTerm *node_term = (NodeTerm *)malloc(sizeof(NodeTerm));
    if (node_term == NULL) {
      fprintf(stderr, "Failed to allocated memory for node_term\n");
      exit(EXIT_FAILURE);
    }
    node_term->utype = NODE_TERM_INT_LIT;
    node_term->value.int_lit = _parser_peek(0);
    _parser_consume(); // int_lit
    return node_term;
  } else if (_parser_peek(0) != NULL && _parser_peek(0)->type == ident) {
    NodeTerm *node_term = (NodeTerm *)malloc(sizeof(NodeTerm));
    if (node_term == NULL) {
      fprintf(stderr, "Failed to allocated memory for node_term\n");
      exit(EXIT_FAILURE);
    }
    node_term->utype = NODE_TERM_IDENT;
    node_term->value.ident = _parser_peek(0);
    _parser_consume(); // ident
    return node_term;
  } else {
    return NULL;
  }
}

NodeBinAdd *_parse_bin_add() {
  if (_parser_peek(0) != NULL && _parser_peek(0)->type == plus) {
    _parser_consume(); //+
    NodeExpr *node_expr = _parse_expr();
    if (node_expr == NULL) {
      fprintf(stderr, "Expected '+'\n");
      exit(EXIT_FAILURE);
    }

    NodeBinAdd *node_bin_add = (NodeBinAdd *)malloc(sizeof(NodeBinAdd));
    node_bin_add->expr = node_expr;
    return node_bin_add;
  } else {
    return NULL;
  }
}

NodeExpr *_parse_expr() {
  NodeTerm *node_term = _parse_term();
  if (node_term == NULL) {
    return NULL;
  }

  NodeExpr *node_expr = (NodeExpr *)malloc(sizeof(NodeExpr));
  if (node_expr == NULL) {
    fprintf(stderr, "Expected '+'\n");
    exit(EXIT_FAILURE);
  }

  node_expr->term = node_term;
  node_expr->bin_add = _parse_bin_add();
  return node_expr;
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
    if (node_expr == NULL) {
      fprintf(stderr, "Invalid expression\n");
      exit(EXIT_FAILURE);
    }

    node_stmt_declare->expr = node_expr;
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
