.global _start

_start:
	mov $100, %rax
	push %rax
	mov 0(%rsp), %rax
	push %rax
	pop %rax
	test %rax, %rax
	jz label0
	mov $200, %rax
	push %rax
	mov $200, %rax
	push %rax
	mov $60, %rax
	pop %rdi
	syscall
	add $8, %rsp
label0:
	mov $22, %rax
	push %rax
	mov 0(%rsp), %rax
	push %rax
	mov $60, %rax
	pop %rdi
	syscall
	add $8, %rsp
	mov $33, %rax
	push %rax
	mov 0(%rsp), %rax
	push %rax
	mov 16(%rsp), %rax
	push %rax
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
