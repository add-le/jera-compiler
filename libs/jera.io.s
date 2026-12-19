# JeraScript standard library: input and output through Linux system calls.

.section .text

# io.print: write the unsigned 64-bit integer in %rdi to stdout, in decimal.
# Uses a 32-byte buffer on the stack (a u64 has at most 20 digits).
# Clobbers %rax, %rcx, %rdx, %rsi, %rdi and %r11.
.global io.print
.type io.print, @function
io.print:
    mov %rdi, %rax
    mov $10, %rcx
    sub $32, %rsp
    lea 32(%rsp), %rsi          # %rsi: start of the digits, filled backwards
1:
    xor %edx, %edx
    div %rcx                    # %rax = %rax / 10, %rdx = %rax % 10
    add $48, %dl                # ASCII '0'
    dec %rsi
    mov %dl, (%rsi)             # one byte per digit
    test %rax, %rax
    jnz 1b
    lea 32(%rsp), %rdx
    sub %rsi, %rdx              # %rdx: number of digits
    mov $1, %rax                # write
    mov $1, %rdi                # stdout
    syscall
    add $32, %rsp
    ret
.size io.print, . - io.print

.section .note.GNU-stack,"",@progbits
