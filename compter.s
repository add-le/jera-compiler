.section .data
    number: .quad 12345      # Le nombre dont vous souhaitez compter les chiffres
    result: .quad 0          # Variable pour stocker le résultat
    count: .quad 0           # Compteur de chiffres

.section .text
    .global _start

_start:
    # Initialisation
    movq (number), %rax      # Charger le nombre dans rax
    movq $0, %rcx            # Initialiser le compteur de chiffres à zéro
    movq $10, %rdi           # Masque pour extraire le chiffre le moins significatif

count_digits_loop:
    cmpq $0, %rax            # Vérifier si rax est devenu zéro
    je done                  # Si oui, nous avons terminé
    andq $0xFFFFFFFFFFFFFFF0, %rax  # Masquer tous les bits sauf les 4 bits de poids faible
    addq $1, %rcx            # Incrémenter le compteur de chiffres
    shrq $4, %rax            # Décaler vers la droite de 4 bits pour extraire le prochain chiffre
    jmp count_digits_loop    # Répéter la boucle

done:
    # À ce stade, rcx contient le nombre de chiffres dans le nombre
    # Vous pouvez maintenant utiliser rcx ou stocker la valeur ailleurs selon vos besoins.

    # Terminer le programme
    movq %rcx, (result)
    # Ajoutez ici le code pour afficher ou utiliser le résultat selon vos besoins

    # Quitter le programme
    movq $60, %rax           # Code de sortie pour exit
    movq (result), %rdi         # Statut de sortie zéro
    syscall
