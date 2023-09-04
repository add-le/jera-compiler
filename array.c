#include <stdlib.h>
#include "array.h"

/** Init the array before usage. */
void array_init(array* arr) {
    arr->_value = NULL;
    arr->_length = 0;
}

/** Clear the array. */
void array_clear(array* arr) {
    free(arr->_value);
    arr->_length = 0;
    arr->_value = NULL;
}

/** Push an element in the array. */
int array_push(array* arr, void* value) {
    // if(arr->_length == 0) {
    //     arr->_value = (void**)malloc(sizeof(value));
    //     arr->_value[0] = value;
    //     arr->_length++;
    // }
    // else {
    arr->_value = (void**)realloc(arr->_value, sizeof(value) * (arr->_length + 1));
    arr->_value[arr->_length]  = value;
    arr->_length++;
    

    return arr->_length;
}

/** Get the length of the array. */
int array_length(array* arr) {
    return arr->_length;
}

/** Convert the array to string if possible. */
char* array_tostring(array* arr) {
    char* string = (char*)malloc(sizeof(char) * (arr->_length + 1));
    for(int i = 0; i < arr->_length; i++) {
        string[i] = (long)arr->_value[i];
    }
    string[arr->_length] = '\0';
    return string;
}
