#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>

#define byte char

int main() {

  int my_number = 2005;
  int digit_number = 0;

  byte stack[4];
  int j = 0;

  do {
    byte rdx = my_number % 10;
    my_number /= 10;
    // Push in the stack
    stack[j] = rdx + 48;
    j++;
    ++digit_number;
  } while (my_number != 0);

  write(1, stack, digit_number);
  printf("\n");

  return 0;
}
