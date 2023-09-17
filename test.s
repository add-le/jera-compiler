.global _start

_start:
  mov $60, %rax
  mov $69, %rdi
  syscall
.global _start

_start:
	mov $14, %rax
	push %rax
