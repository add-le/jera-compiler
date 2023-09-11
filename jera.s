.global _start

_start:
	mov $4, %rax
	push %rax
	mov $22, %rax
	push %rax
	pop %rax
	pop %rbx
	add %rax, %rbx
	push %rbx
	mov $11, %rax
	push %rax
	mov 8(%rsp), %rax
	push %rax
	mov 8(%rsp), %rax
	push %rax
	mov $12, %rax
	push %rax
	mov $13, %rax
	push %rax
	mov 32(%rsp), %rax
	push %rax
	mov $11, %rax
	push %rax
	pop %rax
	pop %rbx
	add %rax, %rbx
	push %rbx
	pop %rax
	pop %rbx
	add %rax, %rbx
	push %rbx
	pop %rax
	pop %rbx
	add %rax, %rbx
	push %rbx
	pop %rax
	pop %rbx
	add %rax, %rbx
	push %rbx
	pop %rax
	pop %rbx
	add %rax, %rbx
	push %rbx
	mov 16(%rsp), %rax
	push %rax
	mov $1, %rax
	push %rax
	mov 24(%rsp), %rax
	push %rax
	mov 24(%rsp), %rax
	push %rax
	pop %rax
	pop %rbx
	add %rax, %rbx
	push %rbx
	pop %rax
	pop %rbx
	add %rax, %rbx
	push %rbx
	pop %rax
	pop %rbx
	add %rax, %rbx
	push %rbx
	mov $60, %rax
	pop %rdi
	syscall
	mov $60, %rax
	mov $0, %rdi
	syscall
