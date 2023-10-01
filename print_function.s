.global _start

print:
    xor %r8b, %r8b # digit_number
    mov %rdi, %r9 # copy_my_number
    mov %rdi, %rax # rax = my_number
   
start_loop:
    xor %rdx, %rdx # rdx = 0
    mov $10, %rcx # rcx = 10 
    divq %rcx # rax = my_number /= 10
    inc %r8b # digit_number++
    test %rax, %rax # my_number == 0 ?
    jnz start_loop

    movzbq %r8b, %r15 # r15 = buffer_size = digit_number
    
    mov %r15, %rcx
    imul $8, %rcx
    sub %rcx, %rsp
    mov %rsp, %r11 # r11 = rsp


    xor %r12, %r12 # i = 0
    mov %r8b, %r13b # r13b = digit_number
    decb %r13b # r13b--

    mov %rcx, %r8

    mov %r9, %r14 # r14 = copy_my_number
start_while:
    mov $1, %rax # rax = 1
    mov $10, %rcx # rcx = 10
    movzbq %r13b, %rbx
    test %rbx, %rbx
    jz if_0
start_pow:
    imul %rcx, %rax
    dec %rbx
    test %rbx, %rbx # r13b == 0 ?
    jnz start_pow
if_0:
    xor %rdx, %rdx # rdx = 0
    mov %rax, %r9 # switch r9 et rax
    mov %r14, %rax
    divq %r9 # rax = copy_my_number / power
    mov %rax, %r10 # r10 = digit
    add $48, %rax # convert to ascii
    
    mov %rax, (%rsp) # buffer[i]
    add $8, %rsp
    decb %r13b # digit_number--

    imul %r9, %r10 # digit = digit * power
    sub %r10, %r14 # copy_my_number -= %r10
    inc %r12 # i++
    
    cmp %r12, %r15 # test si i < buffer_size
    jnz start_while
    
    mov $1, %rax
    mov $1, %rdi
    mov %r11, %rsi
    mov %r8, %rdx
    syscall

    ret

_start:
    mov $528, %rdi
    call print
    mov $60, %rax
	mov $0, %rdi
	syscall
