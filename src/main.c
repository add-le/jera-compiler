#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <ctype.h>
#include "array.h"

/** Get the size of the current file. */
int fsize(FILE* file) {
    // Put the reading seeker at the end of the file
    fseek(file, 0L, SEEK_END);
    // Get the current position of the reading seeker (and so the size of the file)
    int size = ftell(file);
    // Return back at the start the reading seeker (for the incoming fread)
    fseek(file, 0L, SEEK_SET);
    return size;
}

typedef enum {
    _return,
    int_lit,
    semi
} TokenType;

typedef struct {
    TokenType type;
    char* value;
} Token;

array tokenize(char* string) {
    array tokens;
    array_init(&tokens);

    array buffer;
    array_init(&buffer);

    for(int i = 0; i < strlen(string); i++) {
        char c = string[i];
        if(isalpha(c) || c == '_') {
            array_push(&buffer, c);
            i++;
            while(isalnum(c) || c == '_') {
                array_push(&buffer, c);
                i++;
            }
            i--;

            if(strcmp(array_tostring(&buffer), "return")) {
                Token token = {.type = _return, .value = NULL};
                array_push(&tokens, &token);
            } else {
                fprintf(stderr, "Error in tokenize\n");
                exit(EXIT_FAILURE);
            }

            
        }       

    }
}

int main(int argc, char** argv) {
    if(argc != 2) {
        fprintf(stderr, "Incorrect usage. Correct usage is:\nteddy <file.ty>\n");
        return EXIT_FAILURE;
    }

    FILE* sourcefile;
    sourcefile = fopen(argv[1], "r");

    if(sourcefile == NULL) {
        fprintf(stderr, "File %s cannot be opened.\n", argv[1]);
        return EXIT_FAILURE;
    }

    int sourcefile_size = fsize(sourcefile);

    char* sourcefile_string = (char*)malloc(sizeof(char) * (sourcefile_size + 1));
    sourcefile_string[sourcefile_size] = '\0';
  
    size_t ret = fread(sourcefile_string, sourcefile_size, 1, sourcefile);
    fclose(sourcefile);

    tokenize(sourcefile_string);

    printf("\n");
    
    return EXIT_SUCCESS;
}
