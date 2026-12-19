# JeraScript grammar

Notation: **bold** is a terminal, _[name]_ is a non-terminal, `?` makes the part before it optional, `*` repeats it zero or more times.

## Non-terminals

**prog**

- _[block]_\*

**block**

- _[stmt]_;
- _[scope]_
- _[control]_

**stmt**

- exit(_[expr]_)
- print(_[print_args]_)
- println(_[print_args]_)
- _[declaration]_
- define **ident** = _[define_expr]_
- _[assign]_
- _[expr]_

**declaration**

- let **ident** = _[expr]_
- const **ident** = _[expr]_

**control**

- _[if]_
- while (_[expr]_) _[scope]_
- for (_[for_init]_?; _[expr]_; _[for_step]_?) _[scope]_

**for_init**

- _[declaration]_
- _[assign]_
- _[expr]_

**for_step**

- _[assign]_
- _[expr]_

**print_args**

- **ident**
- _[define_expr]_

**define_expr**

- **string_lit**
- **int_lit**

**if**

- if (_[expr]_) _[scope]_ _[else]_

**else**

- else _[scope]_
- else _[if]_
- $\epsilon$

**scope**

- {_[block]\*_}

**expr**

- _[term]_
- _[bin_expr]_

**assign**

- **ident** = _[expr]_
- **ident** += _[expr]_
- **ident** -= _[expr]_
- **ident** \*= _[expr]_
- **ident** /= _[expr]_

**bin_expr**

- _[expr]_ == _[expr]_ <sub>prec = 0</sub>
- _[expr]_ != _[expr]_ <sub>prec = 0</sub>
- _[expr]_ > _[expr]_ <sub>prec = 1</sub>
- _[expr]_ >= _[expr]_ <sub>prec = 1</sub>
- _[expr]_ < _[expr]_ <sub>prec = 1</sub>
- _[expr]_ <= _[expr]_ <sub>prec = 1</sub>
- _[expr]_ \+ _[expr]_ <sub>prec = 2</sub>
- _[expr]_ \- _[expr]_ <sub>prec = 2</sub>
- _[expr]_ \* _[expr]_ <sub>prec = 3</sub>
- _[expr]_ / _[expr]_ <sub>prec = 3</sub>

Operators of the same precedence group from left to right: `20 - 5 - 3` is `(20 - 5) - 3`.

**term**

- **int_lit**
- **ident**_[post]_
- ++**ident**
- --**ident**
- (_[expr]_)

**post**

- ++
- \--
- $\epsilon$

## Terminals

**ident** &rarr; a letter or `_`, then letters, digits or `_`; not a keyword

**int_lit** &rarr; decimal digits, an unsigned integer from 0 to 18446744073709551615 (2<sup>64</sup> - 1)

**string_lit** &rarr; text between double quotes, on one line, with the escapes `\n`, `\t`, `\r`, `\0`, `\\` and `\"`

Keywords: `exit`, `print`, `println`, `let`, `const`, `define`, `if`, `else`, `while`, `for`.

## Comments

`// ...` runs to the end of the line and `/* ... */` can span several lines. Comments may stand between any two tokens. Inside a string literal, `//` and `/*` are plain text.

## Meaning

- Every value is an unsigned 64-bit integer. Comparisons give 1 (true) or 0 (false), and a condition is true when it is not 0.
- `let` declares a variable and `const` a constant: assigning a constant, or using `++` / `--` on it, is a compile error. Both last until the end of their scope `{ }`. The declarations in the init of a `for` last until the end of the loop.
- A name cannot be declared again while it is visible, and a declaration cannot use its own name in its value (`let x = x + 1;` is an error).
- `define` names a literal at compile time, from its line to the end of the file. An integer define can be used in any expression; a string define only in `print` and `println`.
- `print` writes the exact UTF-8 bytes of a string, or the decimal digits of an integer or a variable. `println` writes the same, then one newline.
- `exit(code)` ends the program with `code` (Linux keeps its low 8 bits). A program that reaches its end exits with 0.
