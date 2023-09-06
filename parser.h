#pragma once

#include "array.h"
#include "token.h"

typedef struct {
  Token *int_lit;
} NodeExpr;

typedef struct {
  NodeExpr *expr;
} NodeExit;

NodeExit *parser(array *tokens);
