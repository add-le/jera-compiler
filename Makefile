all:
	gcc main.c array.c -o teddy

asm:
	gcc -c test.s -o test.o
	ld test.o

clear:
	rm -rf *.o