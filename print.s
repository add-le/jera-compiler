.global _start

.section .text
_start:
	mov $1, %rax
  mov $1, %rdi
	lea monprint, %rsi
	mov $11, %rdx
  syscall

  mov $60, %rax
  mov $69, %rdi
  syscall

.section .data
	monprint: .asciz "Mon print\n"
