#include "producer.h"
#include "hashmap.h"
#include "parser.h"
#include <stdio.h>
#include <stdlib.h>
#include <wchar.h>

NodeProg *producer_root = NULL;
int size_producer_output = 1024 * 1024 * 10; // 10Mio
char producer_output[1024 * 1024 * 10];
unsigned int producer_stack_size = 0;
hashmap producer_vars;

void _produce_expr(NodeExpr *expr);

void _producer_pop(char *reg) {
  snprintf(producer_output, size_producer_output, "\tpop %%%s\n", reg);
  producer_stack_size--;
}

void _producer_push(char *reg) {
  snprintf(producer_output, size_producer_output, "\tpush %%%s\n", reg);
  producer_stack_size++;
}

void _produce_term(NodeTerm *term) {
  if (term->utype == NODE_TERM_INT_LIT) {
    snprintf(producer_output, size_producer_output, "\tmov $%s, %%rax\n",
             term->value.int_lit->int_lit->value);
    _producer_push("rax");
  } else if (term->utype == NODE_TERM_IDENT) {
    Var *var = hashmap_get(&producer_vars, term->value.ident->ident->value);
    if (var == NULL) {
      fprintf(stderr, "Invalid identifier '%s'\n",
              term->value.ident->ident->value);
      exit(EXIT_FAILURE);
    }
    snprintf(producer_output, size_producer_output, "\tmov %d(%%rsp), %%rax\n",
             (producer_stack_size - 1 - var->stack_location) * 8);
    _producer_push("rax");
  } else if (term->utype == NODE_TERM_PAREN) {
    _produce_expr(term->value.paren->expr);
  }
}

void _produce_bin_expr(NodeBinExpr *bin_expr) {
  if (bin_expr->utype == NODE_BIN_EXPR_BIN_EXPR_ADD) {
    _produce_expr(bin_expr->value.bin_expr_add->rhs);
    _produce_expr(bin_expr->value.bin_expr_add->lhs);
    _producer_pop("rax");
    _producer_pop("rbx");
    snprintf(producer_output, size_producer_output, "\tadd %%rax %%rbx\n");
    _producer_push("rax");
  } else if (bin_expr->utype == NODE_BIN_EXPR_BIN_EXPR_SUB) {
    _produce_expr(bin_expr->value.bin_expr_add->rhs);
    _produce_expr(bin_expr->value.bin_expr_add->lhs);
    _producer_pop("rax");
    _producer_pop("rbx");
    snprintf(producer_output, size_producer_output, "\tsub %%rax %%rbx\n");
    _producer_push("rax");
  } else if (bin_expr->utype == NODE_BIN_EXPR_BIN_EXPR_DIV) {
    _produce_expr(bin_expr->value.bin_expr_add->rhs);
    _produce_expr(bin_expr->value.bin_expr_add->lhs);
    _producer_pop("rax");
    _producer_pop("rbx");
    snprintf(producer_output, size_producer_output, "\tmulq %%rbx\n");
    _producer_push("rax");
  } else if (bin_expr->utype == NODE_BIN_EXPR_BIN_EXPR_MULTI) {
    _produce_expr(bin_expr->value.bin_expr_add->rhs);
    _produce_expr(bin_expr->value.bin_expr_add->lhs);
    _producer_pop("rax");
    _producer_pop("rbx");
    snprintf(producer_output, size_producer_output, "\tdivq %%rbx\n");
    _producer_push("rax");
  }
}

void _produce_expr(NodeExpr *expr) {
  if (expr->utype == NODE_EXPR_TERM) {
    _produce_term(expr->value.term);
  } else if (expr->utype == NODE_EXPR_BIN_EXPR) {
    _produce_bin_expr(expr->value.bin_expr);
  }
}

void _produce_stmt(NodeStmt *stmt) {

  if (stmt->utype == NODE_STMT_EXIT) {
    _produce_expr(stmt->value.exit->expr);
    snprintf(producer_output, size_producer_output, "\tmov $60, %%rax\n");
    _producer_pop("rdi");
    snprintf(producer_output, size_producer_output, "\tsyscall\n");
  } else if (stmt->utype == NODE_STMT_LET) {
    // Already declare
    if (hashmap_has(&producer_vars, stmt->value.let->ident->value)) {
      fprintf(stderr, "Identifier already declared '%s'\n",
              stmt->value.let->ident->value);
      exit(EXIT_FAILURE);
    } else {
      Var *var = (Var *)malloc(sizeof(Var));
      if (var == NULL) {
        fprintf(stderr, "Failed to allocated memory for var");
        exit(EXIT_FAILURE);
      }
      var->stack_location = producer_stack_size;
      hashmap_set(&producer_vars, stmt->value.let->ident->value, var);
      _produce_expr(stmt->value.let->expr);
    }
  }
}

void producer(NodeProg *root) {
  producer_root = root;
  hashmap_init(&producer_vars);

  // char *buffer = NULL;
  // size_t bufferSize = 0;
  // producer_output = open_memstream(&buffer, &bufferSize);
  // if (producer_output == NULL) {
  //   fprintf(stderr, "Failed to create open_memstream\n");
  //   exit(EXIT_FAILURE);
  // }

  // Header of asm
  snprintf(producer_output, size_producer_output,
           ".global _start\n\n_start:\n");

  for (int i = 0; i < array_length(producer_root->stmts); i++) {
    NodeStmt *stmt = array_at(producer_root->stmts, i);
    _produce_stmt(stmt);
  }

  // Default exit
  snprintf(producer_output, size_producer_output, "\tmov $60, %%rax\n");
  snprintf(producer_output, size_producer_output, "\tmov $0, %%rdi\n");
  snprintf(producer_output, size_producer_output, "\tsyscall\n");

  // fclose(producer_output);

  FILE *assemblyfile;
  assemblyfile = fopen("jera.s", "w");

  if (assemblyfile == NULL) {
    fprintf(stderr, "Error when creating 'jera.s'\n");
    exit(EXIT_FAILURE);
  }

  // size_t n = fwrite(buffer, bufferSize, 1, assemblyfile);
  // if (n != 1) {
  //   fprintf(stderr, "Error when writing 'jera.s'\n");
  //   exit(EXIT_FAILURE);
  // }

  hashmap_clear(&producer_vars);
  fclose(assemblyfile);
  // free(buffer);
}
