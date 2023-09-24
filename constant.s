.global _start

.section .text
_start:
    movq SYS_write, %rax
    movq FILENO_STDOUT, %rdi
    lea MESG, %rsi
    movq $13, %rdx
    syscall

    movq SYS_exit, %rax
    movq $0, %rdi
    syscall

.section .rodata
MESG:          .asciz "Hello WorlR\n"
SYS_write:     .quad  1
SYS_exit:      .quad  60
FILENO_STDOUT: .quad 1
