.global _start

_start:
	mov $11, %rax
	push %rax
	mov $99, %rax
	push %rax
	mov 8(%rsp), %rax
	push %rax
	mov 0(%rsp), %rax
	push %rax
	mov 0(%rsp), %rax
	push %rax
	mov $60, %rax
	pop %rdi
	syscall
	mov $60, %rax
	mov $0, %rdi
	syscall
