#pragma once

typedef enum { _exit, int_lit, period, colon } TokenType;

typedef struct {
  TokenType type;
  char *value;
} Token;
