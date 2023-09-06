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
      node_expr->int_lit = _parser_consume();
      return node_expr;
    } else {
      fprintf(stderr, "Failed to allocated memory for node_expr\n");
      exit(EXIT_FAILURE);
    }
  } else {
    return NULL;
  }
}

NodeExit *parser(array *tokens) {

  parser_tokens = tokens;
  parser_index = 0;

  NodeExpr *node_expr = NULL;
  NodeExit *node_exit = NULL;

  while (_parser_peek(0) != NULL) {
    if (_parser_peek(0)->type == _exit) {
      _parser_consume();
      _parser_consume(); // TODO: represents ':'
      node_expr = _parse_expr();
      if (node_expr != NULL) {
        node_exit = (NodeExit *)malloc(sizeof(NodeExit));
        if (node_exit != NULL) {
          node_exit->expr = node_expr;
        } else {
          fprintf(stderr, "Failed to allocated memory for node_exit\n");
          exit(EXIT_FAILURE);
        }
      } else {
        fprintf(stderr, "Invalid expression\n");
        exit(EXIT_FAILURE);
      }

      if (_parser_peek(0) == NULL || _parser_peek(0)->type != period) {
        fprintf(stderr, "Missing period\n");
        exit(EXIT_FAILURE);
      } else {
        _parser_consume();
      }
    }
  }

  return node_exit;
}
