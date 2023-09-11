## Non terminaux

**prog**

- _[stmt]_\*

**stmt**

- exit(_[expr]_);
- let **ident** = _[expr]_;

**expr**

- _[term]_ _[bin_add]_

**bin_add**

- \+ _[expr]_
- **ε**

**term**

- **int_lit**
- **ident**

## Terminaux

**ident** &rarr; /nom de la variable/

**int_lit** &rarr; /nombre entier/

**ε** &rarr; /retour null/
