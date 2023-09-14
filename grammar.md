## Non terminaux

**prog**

- _[stmt]_\*

**stmt**

- exit(_[expr]_);
- let **ident** = _[expr]_;

**expr**

- _[term]_
- _[bin_expr_small]_

**bin_expr_small**

- _[expr]_ \+ _[expr]_
- _[expr]_ \- _[expr]_
- **ε**

**term**

- **int_lit**
- **ident**

## Terminaux

**ident** &rarr; /nom de la variable/

**int_lit** &rarr; /nombre entier/

**ε** &rarr; /retour null/
