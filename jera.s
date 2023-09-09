.global _start

_start:
	mov $60, %rax
	mov $77, %rdi
	syscall
