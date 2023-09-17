.global _start

_start:
	mov $1, %rax
  mov $1, %rdi
	lea [monprint], %rsi
	mov $11, %rdx
  syscall

  mov $60, %rax
  mov $69, %rdi
  syscall

.data
	monprint: .ascii "Mon print\n\0"
