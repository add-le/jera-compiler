.global io.print

io.print:
    xor %r8, %r8
    mov %rdi, %rax
    mov $10, %rcx
    start_loop:
    xor %rdx, %rdx
    div %rcx
    add $48, %rdx
    push %rdx
    inc %r8
    test %rax, %rax
    jnz start_loop
    mov $1, %rax
    mov $1, %rdi
    mov %rsp, %rsi
    imul $8, %r8
    mov %r8, %rdx
    syscall
    add %r8, %rsp
    ret

