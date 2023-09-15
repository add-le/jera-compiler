.global _start

_start:
	mov $5, %rax
	push %rax
	mov $10, %rax
	push %rax
	pop %rax
	pop %rbx
	divq %rbx
	push %rax
	mov $3, %rax
	push %rax
	mov $11, %rax
	push %rax
	pop %rax
	pop %rbx
	mulq %rbx
	push %rax
	mov $44, %rax
	push %rax
	mov $22, %rax
	push %rax
	pop %rax
	pop %rbx
	add %rax, %rbx
	push %rbx
	pop %rax
	pop %rbx
	sub %rbx, %rax
	push %rax
	pop %rax
	pop %rbx
	add %rax, %rbx
	push %rbx
	mov 0(%rsp), %rax
	push %rax
	mov $60, %rax
	pop %rdi
	syscall
	mov $60, %rax
	mov $0, %rdi
	syscall
