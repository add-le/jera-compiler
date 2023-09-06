#include "array.h"
#include "lexer.h"
#include <ctype.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/**
 * @brief
 * Get the size of the current file.
 * @param file
 * @return int
 */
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

// void parser(array tokens) {
//   char *buffer = NULL;
//   size_t bufferSize = 0;
//   FILE *output = open_memstream(&buffer, &bufferSize);
//   int len = array_length(&tokens);

//   // Header of asm
//   fprintf(output, ".global _start\n\n_start:\n");

//   for (int i = 0; i < len; i++) {
//     Token *token = array_at(&tokens, i);
//     if (token->type == _exit) {
//       fprintf(output, "\tmov $60, %%rax\n");
//       Token *ret = array_at(&tokens, i + 2);
//       fprintf(output, "\tmov $%s, %%rdi\n", ret->value);
//       fprintf(output, "\tsyscall\n");
//     } else if (token->type == colon) {
//       // fprintf(output, ":");
//     } else if (token->type == int_lit) {
//       // fprintf(output, "%s", token->value);
//     } else if (token->type == period) {
//       // fprintf(output, ".");
//     }
//   }

//   fclose(output);

//   FILE *assemblyfile;
//   assemblyfile = fopen("teddy.s", "w");

//   if (assemblyfile == NULL) {
//     fprintf(stderr, "Error when creating 'teddy.s'\n");
//     exit(EXIT_FAILURE);
//   }

//   size_t n = fwrite(buffer, bufferSize, 1, assemblyfile);
//   if (n != 1) {
//     fprintf(stderr, "Error when writing 'teddy.s'\n");
//     exit(EXIT_FAILURE);
//   }

//   fclose(assemblyfile);
//   free(buffer);
// }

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

  // TODO: read return value
  fread(sourcefile_string, sourcefile_size, 1, sourcefile);
  fclose(sourcefile);

  array tokens = lexer(sourcefile_string);

  // Token to asm
  // parser(tokens);

  // printf("\n");

  // Free
  array_clear(&tokens);

  return EXIT_SUCCESS;
}
