#pragma once

#include "array.h"
#include "token.h"

typedef struct NodeExpr NodeExpr;

typedef struct {
  Token *int_lit;
} NodeTermIntLit;

typedef struct {
  Token *ident;
} NodeTermIdent;

typedef struct {
  NodeExpr *expr;
} NodeTermParen;

typedef struct {
  NodeExpr *lhs;
  NodeExpr *rhs;
} NodeBinExprAdd;

typedef struct {
  NodeExpr *lhs;
  NodeExpr *rhs;
} NodeBinExprMulti;

typedef struct {
  NodeExpr *lhs;
  NodeExpr *rhs;
} NodeBinExprSub;

typedef struct {
  NodeExpr *lhs;
  NodeExpr *rhs;
} NodeBinExprDiv;

#define NODE_BIN_EXPR_BIN_EXPR_ADD 0
#define NODE_BIN_EXPR_BIN_EXPR_MULTI 1
#define NODE_BIN_EXPR_BIN_EXPR_SUB 2
#define NODE_BIN_EXPR_BIN_EXPR_DIV 3
typedef struct {
  unsigned char utype;
  union {
    NodeBinExprAdd *bin_expr_add;
    NodeBinExprMulti *bin_expr_multi;
    NodeBinExprSub *bin_expr_sub;
    NodeBinExprDiv *bin_expr_div;
  } value;
} NodeBinExpr;

#define NODE_TERM_INT_LIT 0
#define NODE_TERM_IDENT 1
#define NODE_TERM_PAREN 2
typedef struct {
  unsigned char utype;
  union {
    NodeTermIntLit *int_lit;
    NodeTermIdent *ident;
    NodeTermParen *paren;
  } value;
} NodeTerm;

#define NODE_EXPR_TERM 0
#define NODE_EXPR_BIN_EXPR 1
typedef struct NodeExpr {
  unsigned char utype;
  union {
    NodeTerm *term;
    NodeBinExpr *bin_expr;
  } value;
} NodeExpr;

typedef struct {
  NodeExpr *expr;
} NodeStmtExit;

typedef struct {
  Token *ident;
  NodeExpr *expr;
} NodeStmtLet;

#define NODE_STMT_EXIT 0
#define NODE_STMT_LET 1
typedef struct {
  unsigned char utype;
  union {
    NodeStmtExit *exit;
    NodeStmtLet *let;
  } value;
} NodeStmt;

typedef struct {
  array *stmts;
} NodeProg;

NodeProg *parser(array *tokens);
