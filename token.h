#pragma once

typedef enum { _exit, int_lit, period, colon, dollar, ident, eq } TokenType;

typedef struct {
  TokenType type;
  char *value;
} Token;
