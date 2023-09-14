#include "lexer.h"
#include "array.h"
#include <ctype.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

char *lexer_source;
int lexer_index = 0;

/**
 * @brief
 *
 * @return char
 */
char _lexer_consume() { return lexer_source[lexer_index++]; }

/**
 * @brief
 *
 * @param ahead
 * @return char
 */
char _lexer_peek(int ahead) {
  if (strlen(lexer_source) < lexer_index + ahead) {
    return '\0';
  } else {
    return lexer_source[lexer_index + ahead];
  }
}

/**
 * @brief
 *
 * @param src
 * @return array
 */
array lexer(char *src) {
  lexer_source = src;
  lexer_index = 0;

  array tokens;
  array_init(&tokens);

  array buffer;
  array_init(&buffer);

  while (_lexer_peek(0) != '\0') {
    // Starting of string name, keywoard...
    if (isalpha(_lexer_peek(0)) || _lexer_peek(0) == '_') {
      array_push(&buffer, (void *)(long)_lexer_consume());

      // More than one char, grammar => (_[a-zA-Z](_@[a-zA-Z])*)
      while (_lexer_peek(0) != '\0' &&
             (isalnum(_lexer_peek(0)) || _lexer_peek(0) == '@' ||
              _lexer_peek(0) == '_')) {

        array_push(&buffer, (void *)(long)_lexer_consume());
      }

      if (strcmp(array_tostring(&buffer), "exit") == 0) {
        Token *token_ptr = (Token *)malloc(sizeof(Token));
        token_ptr->type = _exit;
        token_ptr->value = NULL;
        array_push(&tokens, (Token *)token_ptr);

        array_clear(&buffer);
        array_init(&buffer);
        continue;
      } else if (strcmp(array_tostring(&buffer), "let") == 0) {
        Token *token_ptr = (Token *)malloc(sizeof(Token));
        token_ptr->type = let;
        token_ptr->value = NULL;
        array_push(&tokens, (Token *)token_ptr);

        array_clear(&buffer);
        array_init(&buffer);
        continue;
      } else {
        Token *token_ptr = (Token *)malloc(sizeof(Token));
        token_ptr->type = ident;
        token_ptr->value = array_tostring(&buffer);
        array_push(&tokens, (Token *)token_ptr);
        array_clear(&buffer);
        array_init(&buffer);
        continue;
      }
    } else if (isspace(_lexer_peek(0))) {
      // Skip white spaces
      _lexer_consume();
      continue;
    } else if (_lexer_peek(0) == ';') {
      Token *token_ptr = (Token *)malloc(sizeof(Token));
      token_ptr->type = semi_colon;
      token_ptr->value = NULL;
      array_push(&tokens, (Token *)token_ptr);

      _lexer_consume();
      continue;
    } else if (_lexer_peek(0) == '(') {
      Token *token_ptr = (Token *)malloc(sizeof(Token));
      token_ptr->type = par_open;
      token_ptr->value = NULL;
      array_push(&tokens, (Token *)token_ptr);

      _lexer_consume();
      continue;
    } else if (_lexer_peek(0) == '+') {
      Token *token_ptr = (Token *)malloc(sizeof(Token));
      token_ptr->type = plus;
      token_ptr->value = NULL;
      array_push(&tokens, (Token *)token_ptr);

      _lexer_consume();
      continue;
    } else if (_lexer_peek(0) == '-') {
      Token *token_ptr = (Token *)malloc(sizeof(Token));
      token_ptr->type = minus;
      token_ptr->value = NULL;
      array_push(&tokens, (Token *)token_ptr);

      _lexer_consume();
      continue;
    } else if (_lexer_peek(0) == '/') {
      Token *token_ptr = (Token *)malloc(sizeof(Token));
      token_ptr->type = slash;
      token_ptr->value = NULL;
      array_push(&tokens, (Token *)token_ptr);

      _lexer_consume();
      continue;
    } else if (_lexer_peek(0) == '*') {
      Token *token_ptr = (Token *)malloc(sizeof(Token));
      token_ptr->type = star;
      token_ptr->value = NULL;
      array_push(&tokens, (Token *)token_ptr);

      _lexer_consume();
      continue;
    } else if (_lexer_peek(0) == ')') {
      Token *token_ptr = (Token *)malloc(sizeof(Token));
      token_ptr->type = par_close;
      token_ptr->value = NULL;
      array_push(&tokens, (Token *)token_ptr);

      _lexer_consume();
      continue;
    } else if (_lexer_peek(0) == '=') {
      Token *token_ptr = (Token *)malloc(sizeof(Token));
      token_ptr->type = eq;
      token_ptr->value = NULL;
      array_push(&tokens, (Token *)token_ptr);

      _lexer_consume();
      continue;
    } else if (isdigit(_lexer_peek(0))) {
      array_push(&buffer, (void *)(long)_lexer_consume());

      while (_lexer_peek(0) != '\0' && isdigit(_lexer_peek(0))) {
        array_push(&buffer, (void *)(long)_lexer_consume());
      }

      Token *token_ptr = (Token *)malloc(sizeof(Token));
      token_ptr->type = int_lit;
      token_ptr->value = array_tostring(&buffer);
      array_push(&tokens, (Token *)token_ptr);

      array_clear(&buffer);
      array_init(&buffer);
      continue;
    } else {
      fprintf(stderr, "Unrecognized token '%c'\n", _lexer_peek(0));
      exit(EXIT_FAILURE);
    }
  }

  array_clear(&buffer);

  return tokens;
}
