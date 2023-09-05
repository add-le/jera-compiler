#include "array.h"
#include <ctype.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/** Get the size of the current file. */
int fsize(FILE *file) {
  // Put the reading seeker at the end of the file
  fseek(file, 0L, SEEK_END);
  // Get the current position of the reading seeker (and so the size of the
  // file)
  int size = ftell(file);
  // Return back at the start the reading seeker (for the incoming fread)
  fseek(file, 0L, SEEK_SET);
  return size;
}

typedef enum { _exit, int_lit, dot, ddot } TokenType;

typedef struct {
  TokenType type;
  char *value;
} Token;

array tokenize(char *string) {
  array tokens;
  array_init(&tokens);

  array buffer;
  array_init(&buffer);

  for (int i = 0; i < strlen(string); i++) {
    if (isalpha(string[i]) || string[i] == '_') {
      array_push(&buffer, (void *)(long)string[i]);
      i++;

      while (isalnum(string[i]) || string[i] == '_' || string[i] == '@') {
        array_push(&buffer, (void *)(long)string[i]);
        i++;
      }
      i--;

      if (strcmp(array_tostring(&buffer), "teddy@exit") == 0) {
        //Token token = {.type = _exit, .value = NULL};
	Token* token_ptr = (Token*)malloc(sizeof(Token));
	token_ptr->type = _exit;
	token_ptr->value = NULL;
        array_push(&tokens, (Token*)token_ptr);
        Token *test = tokens._value[0];
        printf("pointer e %d\n", test->type);
        array_clear(&buffer);
      } else {
        fprintf(stderr, "Error in tokenize\n");
        exit(EXIT_FAILURE);
      }
    } else if (isspace(string[i])) {
      continue;
    } else if (isdigit(string[i])) {
    } else if (string[i] == ':') {
      Token token = {.type = ddot, .value = NULL};
      printf("pointer dd %p\n", &token);
      array_push(&tokens, (void *)(long)&token);
    } else if (string[i] == '.') {
      Token token = {.type = dot, .value = NULL};
      printf("pointer d %p\n", &token);
      array_push(&tokens, (void *)(long)&token);
    }
  }

  Token *test = tokens._value[0];
  Token *test2 = tokens._value[1];
  printf("monprint 5 %d %d\n", test->type, test2->type);

  return tokens;
}

int main(int argc, char **argv) {
  if (argc != 2) {
    fprintf(stderr, "Incorrect usage. Correct usage is:\nteddy <file.ty>\n");
    return EXIT_FAILURE;
  }

  FILE *sourcefile;
  sourcefile = fopen(argv[1], "r");

  if (sourcefile == NULL) {
    fprintf(stderr, "File %s cannot be opened.\n", argv[1]);
    return EXIT_FAILURE;
  }

  int sourcefile_size = fsize(sourcefile);

  char *sourcefile_string =
      (char *)malloc(sizeof(char) * (sourcefile_size + 1));
  sourcefile_string[sourcefile_size] = '\0';

  size_t ret = fread(sourcefile_string, sourcefile_size, 1, sourcefile);
  fclose(sourcefile);

  array tokens = tokenize(sourcefile_string);

  Token *test = tokens._value[0];
  Token *test2 = tokens._value[1];
  printf("monprint %d %d\n", test->type, test2->type);

  // Token to asm

  char *buffer = NULL;
  size_t bufferSize = 0;
  FILE *output = open_memstream(&buffer, &bufferSize);

  int len = array_length(&tokens);
  Token *token = array_at(&tokens, 0);
  printf("token %d size: %d\n", token->type, array_length(&tokens));
  for (int i = 0; i < len; i++) {
    Token *token = array_at(&tokens, i);
    if (token->type == _exit) {
      fprintf(output, "");;
    } else if(token->type == dot)
    printf("token %d size: %d\n", token->type, array_length(&tokens));
  }

  fclose(output);

  printf("monstream %s\n", buffer);

  printf("\n");

  // Free
  array_clear(&tokens);
  free(buffer);

  return EXIT_SUCCESS;
}
