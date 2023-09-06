.global _start

_start:
	mov $60, %rax
	mov $234, %rdi
	syscall
