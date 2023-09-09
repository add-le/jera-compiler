#include "producer.h"
#include "parser.h"
#include <stdio.h>
#include <stdlib.h>

NodeProg *producer_root;

void producer(NodeProg *root) {

  producer_root = root;

  char *buffer = NULL;
  size_t bufferSize = 0;
  FILE *output = open_memstream(&buffer, &bufferSize);

  NodeStmt *first = array_at(root->stmts, 0);

  // Header of asm
  fprintf(output, ".global _start\n\n_start:\n");
  fprintf(output, "\tmov $60, %%rax\n");
  fprintf(output, "\tmov $%s, %%rdi\n",
          first->value._exit->expr->value.int_lit->int_lit->value);
  fprintf(output, "\tsyscall\n");

  fclose(output);

  FILE *assemblyfile;
  assemblyfile = fopen("jera.s", "w");

  if (assemblyfile == NULL) {
    fprintf(stderr, "Error when creating 'jera.s'\n");
    exit(EXIT_FAILURE);
  }

  size_t n = fwrite(buffer, bufferSize, 1, assemblyfile);
  if (n != 1) {
    fprintf(stderr, "Error when writing 'jera.s'\n");
    exit(EXIT_FAILURE);
  }

  fclose(assemblyfile);
  free(buffer);
}
