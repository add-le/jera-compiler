all:
	gcc -ggdb -O0 -g -Wall main.c array.c lexer.c parser.c producer.c hashmap.c -o jera

asm:
	gcc -c test.s -o test.o
	ld test.o

arm:
	gcc -c android.s -o android.o
	ld android.o

test:
	./jera test.jera
	gcc -c jera.s
	ld jera.o

ts:
	gcc -c jera.s
	ld jera.o

clear:
	rm -rf *.o
