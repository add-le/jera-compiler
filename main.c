#include "array.h"
#include "hashmap.h"
#include "lexer.h"
#include "parser.h"
#include "producer.h"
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

  // array tokens = lexer(sourcefile_string);

  // // Token to asm
  // NodeExit *root = parser(&tokens);

  // // Generate asm code
  // producer(root);

  // hashmap map;
  // hashmap_init(&map);

  // hashmap_set(&map, "ma_variable", (void *)12);
  // hashmap_set(&map, "x", (void *)11);
  // hashmap_set(&map, "x", (void *)80);
  // hashmap_set(&map, "test", (void *)22);

  // printf("ma_variable %d\n", hashmap_get(&map, "ma_variable"));
  // printf("x %d\n", hashmap_get(&map, "x"));
  // printf("test %d\n", hashmap_get(&map, "test"));

  // printf("\n");

  // Free
  // free(root->expr);
  // free(root);
  // hashmap_clear(&map);
  // array_clear(&tokens);

  return EXIT_SUCCESS;
}
