all:
	gcc main.c array.c -o teddy

asm:
	gcc -c test.s -o test.o
	ld test.o

arm:
	gcc -c android.s -o android.o
	ld android.o

clear:
	rm -rf *.o
