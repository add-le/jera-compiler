.global _start

_start:
	mov $100, %rax
	push %rax
	mov $22, %rax
	push %rax
	add $8, %rsp
	mov $33, %rax
	push %rax
