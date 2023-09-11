#pragma once

#include "array.h"
#include "token.h"

typedef struct NodeExpr NodeExpr;

#define NODE_TERM_INT_LIT 0
#define NODE_TERM_IDENT 1
typedef struct {
  int utype;
  union {
    Token *int_lit;
    Token *ident;
  } value;
} NodeTerm;

typedef struct {
  NodeExpr *expr;
} NodeBinAdd;

struct NodeExpr {
  NodeTerm *term;
  NodeBinAdd *bin_add;
};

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

NodeProg *parser(array *tokens);
