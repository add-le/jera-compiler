#pragma once

#include "array.h"
#include "token.h"

typedef struct {
  Token *int_lit;
} NodeExprIntLit;

typedef struct {
  Token *ident;
} NodeExprIdent;

#define NODE_EXPR_INT_LIT 0
#define NODE_EXPR_IDENT 1

typedef struct {
  int utype;
  union {
    NodeExprIntLit *int_lit;
    NodeExprIdent *ident;
  } value;
} NodeExpr;

typedef struct {
  NodeExpr *expr;
} NodeStmtExit;

typedef struct {
  Token *ident;
  NodeExpr *expr;
} NodeStmtDeclare;

#define NODE_STMT_EXIT 0
#define NODE_STMT_DECLARE 1

typedef struct {
  int utype;
  union {
    NodeStmtExit *_exit;
    NodeStmtDeclare *declare;
  } value;
} NodeStmt;

typedef struct {
  array *stmts;
} NodeProg;

NodeProg *parse_prog(array *tokens);
