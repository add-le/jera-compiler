#pragma once

typedef enum {
  _exit,
  int_lit,
  semi_colon,
  ident,
  eq,
  let,
  par_open,
  par_close,
  plus
} TokenType;

typedef struct {
  TokenType type;
  char *value;
} Token;
