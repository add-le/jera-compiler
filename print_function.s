.global _start

print:
    xor %r8, %r8 # digit_number
    mov %rdi, %rax # rax = my_number
   
start_loop:
    xor %rdx, %rdx # rdx = 0
    mov $10, %rcx # rcx = 10 
    div %rcx # rax = my_number /= 10
    add $48, %rdx # ASCII
    push %rdx
    inc %r8 # digit_number++
    test %rax, %rax # my_number == 0 ?
    jnz start_loop

    mov $1, %rax
    mov $1, %rdi
    mov %rsp, %rsi
    imul $8, %r8
    mov %r8, %rdx
    syscall

    add %r8, %rsp
    ret

_start:
    mov $2005, %rdi
    call print
    mov $60, %rax
	mov $0, %rdi
	syscall
