# Jera Compiler

[![GPLv3 License](https://img.shields.io/badge/License-GPL%20v3-yellow.svg)](https://opensource.org/licenses/)
[![Language TypeScript](https://img.shields.io/badge/Language-typescript-blue)](https://www.typescriptlang.org/)
[![Target x86-64](https://img.shields.io/badge/Target-x86--64-blue)](https://en.wikipedia.org/wiki/X86-64)

The compiler for JeraScript, a small programming language: it turns a `.jera` file into x86-64 assembly for Linux, with no runtime and no C library.

## Features

- Hand-written lexer, recursive-descent parser with operator precedence, and assembly generator
- 64-bit unsigned integers: `let`, `const`, `=`, `+=`, `-=`, `*=`, `/=`, prefix and postfix `++` / `--`
- Arithmetic `+ - * /` and comparisons `== != < > <= >=`, with parentheses
- `if` / `else if` / `else`, `while`, `for`, nested scopes
- `print` and `println` of text, numbers and variables, byte for byte (UTF-8, escapes such as `\n` and `\"`)
- `define` for compile-time constants, usable in expressions
- `exit(code)` and `//` or `/* */` comments
- Errors with the file, line and column, such as `prog.jera:2:6: error: undeclared identifier 'b'`
- A small standard library in assembly (`libs/jera.io.s`) that prints numbers through Linux system calls
- Jest tests for each statement, operator and error, and for the command line
- The full grammar is in [docs/grammar.md](docs/grammar.md)

Not done yet: functions.

## Installation

Needs Node.js 24 or later (`.nvmrc` pins 26), and GNU `as` and `ld` on Linux x86-64 to run the output.

```bash
  npm ci
  npm run build
```

Run the tests, the linter and the type check:

```bash
  npm test
  npm run lint
  npm run typecheck
```

On Linux x86-64 the tests compile, assemble, link and run every program. On other systems they check the generated assembly and skip the runs. To run them all from another system, use Docker:

```bash
  docker run --rm --platform linux/amd64 -v "$PWD":/src:ro -w /w amd64/node:26-alpine sh -c \
    'apk add -q binutils && cp -r /src/. . && rm -rf node_modules build && npm ci && npm test'
```

## Usage

```bash
  jera [-o output.s] [file]
```

`./jera` runs the built compiler from the repository folder (`node build/main.js` does the same). It writes `file.s` next to a `file.jera`, or adds `.s` to another name. `-o` picks the output file, `-o -` writes to standard output. Without a file, it reads standard input and writes standard output. On an error it prints the position and exits with code 1.

`count.jera`:

```js
// Print 1 to 5, then the sum
define title = "Counting";
println(title);

let i = 1;
let sum = 0;
while (i <= 5) {
  println(i);
  sum += i;
  i++;
}

if (sum == 15) {
  println("sum is 15");
} else {
  println("wrong sum");
}

exit(sum);
```

Compile, assemble, link and run it:

```bash
  ./jera count.jera
  as libs/jera.io.s -o jera.io.o
  as count.s -o count.o
  ld count.o jera.io.o -o count
  ./count; echo $?
```

It prints `Counting`, the numbers 1 to 5 and `sum is 15`, then exits with code 15.

`npm run example` does the same for `test.jera`, a `for` loop that prints 0 to 9.

A shorter program shows the generated assembly: `let x = 3; println("hi"); exit(x);` becomes

```asm
.global _start

.section .text
_start:
	mov $3, %rax
	push %rax
	mov $1, %rax
	mov $1, %rdi
	lea str0(%rip), %rsi
	mov $str0_len, %rdx
	syscall
	mov 0(%rsp), %rax
	push %rax
	mov $60, %rax
	pop %rdi
	syscall
	mov $60, %rax
	mov $0, %rdi
	syscall

.section .rodata
str0:	.ascii "hi\012"
	str0_len = . - str0

.section .note.GNU-stack,"",@progbits
```

## Authors

- [@add-le](https://github.com/add-le)

## License

[GPL v3](https://github.com/add-le/jera-compiler/blob/master/LICENSE)
