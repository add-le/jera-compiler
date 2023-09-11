#include "producer.h"
#include "hashmap.h"
#include "parser.h"
#include <stdio.h>
#include <stdlib.h>

NodeProg *producer_root = NULL;
FILE *producer_output = NULL;
unsigned int producer_stack_size = 0;
hashmap producer_vars;

void _produce_expr(NodeExpr *expr);

void _producer_pop(char *reg) {
  fprintf(producer_output, "\tpop %%%s\n", reg);
  producer_stack_size--;
}

void _producer_push(char *reg) {
  fprintf(producer_output, "\tpush %%%s\n", reg);
  producer_stack_size++;
}

void _produce_term(NodeTerm *term) {
  if (term->utype == NODE_TERM_INT_LIT) {
    fprintf(producer_output, "\tmov $%s, %%rax\n", term->value.int_lit->value);
    _producer_push("rax");
  } else if (term->utype == NODE_TERM_IDENT) {
    Var *var = hashmap_get(&producer_vars, term->value.ident->value);
    if (var == NULL) {
      fprintf(stderr, "Invalid identifier '%s'\n", term->value.ident->value);
      exit(EXIT_FAILURE);
    }
    fprintf(producer_output, "\tmov %d(%%rsp), %%rax\n",
            (producer_stack_size - 1 - var->stack_location) * 8);
    _producer_push("rax");
  }
}

void _produce_bin_add(NodeBinAdd *bin_add) {
  _produce_expr(bin_add->expr);
  _producer_pop("rax");
  _producer_pop("rbx");
  fprintf(producer_output, "\tadd %%rax, %%rbx\n");
  _producer_push("rbx");
}

void _produce_expr(NodeExpr *expr) {
  _produce_term(expr->term);
  if (expr->bin_add != NULL) {
    _produce_bin_add(expr->bin_add);
  }
}

void _produce_stmt(NodeStmt *stmt) {

  if (stmt->utype == NODE_STMT_EXIT) {
    _produce_expr(stmt->value._exit->expr);
    fprintf(producer_output, "\tmov $60, %%rax\n");
    _producer_pop("rdi");
    fprintf(producer_output, "\tsyscall\n");
  } else if (stmt->utype == NODE_STMT_DECLARE) {
    // Already declare
    if (hashmap_has(&producer_vars, stmt->value.declare->ident->value)) {
      fprintf(stderr, "Identifier already declared '%s'\n",
              stmt->value.declare->ident->value);
      exit(EXIT_FAILURE);
    } else {
      Var *var = (Var *)malloc(sizeof(Var));
      if (var == NULL) {
        fprintf(stderr, "Failed to allocated memory for var");
        exit(EXIT_FAILURE);
      }
      var->stack_location = producer_stack_size;
      hashmap_set(&producer_vars, stmt->value.declare->ident->value, var);
      _produce_expr(stmt->value.declare->expr);
    }
  }
}

void producer(NodeProg *root) {
  producer_root = root;
  hashmap_init(&producer_vars);

  char *buffer = NULL;
  size_t bufferSize = 0;
  producer_output = open_memstream(&buffer, &bufferSize);
  if (producer_output == NULL) {
    fprintf(stderr, "Failed to create open_memstream\n");
    exit(EXIT_FAILURE);
  }

  // Header of asm
  fprintf(producer_output, ".global _start\n\n_start:\n");

  for (int i = 0; i < array_length(producer_root->stmts); i++) {
    NodeStmt *stmt = array_at(producer_root->stmts, i);
    _produce_stmt(stmt);
  }

  // Default exit
  fprintf(producer_output, "\tmov $60, %%rax\n");
  fprintf(producer_output, "\tmov $0, %%rdi\n");
  fprintf(producer_output, "\tsyscall\n");

  fclose(producer_output);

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

  hashmap_clear(&producer_vars);
  fclose(assemblyfile);
  free(buffer);
}
