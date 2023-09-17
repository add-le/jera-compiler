.global _start

_start:
	mov $30, %rax
	push %rax
	mov $44, %rax
	push %rax
	mov $10, %rax
	push %rax
	mov 16(%rsp), %rax
	push %rax
	pop %rax
	pop %rbx
	cmp %rbx, %rax
	mov $1, %rax
	mov $0, %rbx
	cmovae %rbx, %rax
	push %rax
	pop %rax
	test %rax, %rax
	jz label0
	mov 8(%rsp), %rax
	push %rax
	mov $60, %rax
	pop %rdi
	syscall
	add $0, %rsp
label0:
	mov 0(%rsp), %rax
	push %rax
	mov $60, %rax
	pop %rdi
	syscall
	mov $60, %rax
	mov $0, %rdi
	syscall
