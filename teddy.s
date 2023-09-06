.global _start

_start:
	mov $60, %rax
	mov $99, %rdi
	syscall
