all:
	gcc src/main.c src/libs/array/array.c -Isrc/libs/array -o teddy

clear:
	rm -rf *.o