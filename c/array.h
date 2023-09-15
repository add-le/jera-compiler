#pragma once

typedef struct {
  void **_value;
  int _length;
} array;

/** Init the array before usage. */
void array_init(array *arr);

/** Push an element in the array. */
int array_push(array *arr, void *value);

/** Get the length of the array. */
int array_length(array *arr);

/** Convert the array to string if possible. */
char *array_tostring(array *arr);

/** Clear the array. */
void array_clear(array *arr);

/** Get specific item from certain position. */
void *array_at(array *arr, int position);
