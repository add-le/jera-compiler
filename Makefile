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
	as test.s -o test.o
	ld libs/jera.io.o test.o -o a.out

print:
	gcc -c print.s
	ld print.o

clear:
	rm -rf *.o
