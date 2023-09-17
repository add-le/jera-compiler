.global _start

_start:
	mov $22, %rax
	push %rax
	mov $30, %rax
	push %rax
	mov 8(%rsp), %rax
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
