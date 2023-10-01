.global _start



_start:
    mov $7584, %rdi
    call print

    mov $60, %rax
	mov $0, %rdi
	syscall
