all:
	gcc -Wall main.c array.c lexer.c parser.c producer.c hashmap.c -o teddy

asm:
	gcc -c test.s -o test.o
	ld test.o

arm:
	gcc -c android.s -o android.o
	ld android.o

test:
	./teddy test.ty
	gcc -c teddy.s
	ld teddy.o

clear:
	rm -rf *.o
