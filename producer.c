#include "producer.h"
#include "parser.h"
#include <stdio.h>
#include <stdlib.h>

NodeExit *producer_root;

void producer(NodeExit *root) {

  producer_root = root;

  char *buffer = NULL;
  size_t bufferSize = 0;
  FILE *output = open_memstream(&buffer, &bufferSize);

  // Header of asm
  fprintf(output, ".global _start\n\n_start:\n");
  fprintf(output, "\tmov $60, %%rax\n");
  fprintf(output, "\tmov $%s, %%rdi\n", root->expr->int_lit->value);
  fprintf(output, "\tsyscall\n");

  fclose(output);

  FILE *assemblyfile;
  assemblyfile = fopen("teddy.s", "w");

  if (assemblyfile == NULL) {
    fprintf(stderr, "Error when creating 'teddy.s'\n");
    exit(EXIT_FAILURE);
  }

  size_t n = fwrite(buffer, bufferSize, 1, assemblyfile);
  if (n != 1) {
    fprintf(stderr, "Error when writing 'teddy.s'\n");
    exit(EXIT_FAILURE);
  }

  fclose(assemblyfile);
  free(buffer);
}
