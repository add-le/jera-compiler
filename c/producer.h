#pragma once

#include "parser.h"

typedef struct {
  unsigned int stack_location;
} Var;

void producer(NodeProg *root);
