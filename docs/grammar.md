## Non terminaux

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
- const **ident** = _[expr]_
- define **ident** = _[define_expr]_
- let **ident** = _[expr]_
- _[assign]_
- _[expr]_
- // _**any_chars**_ <u>EOL</u>
- /\* _**any_chars**_ \*/

**control**

- _[if]_
- while (_[expr]_) _[scope]_
- for (_[stmt]_?; _[expr]_; _[stmt]_?) _[scope]_

**print_args**

- **ident**
- _[define_expr]_

**define_expr**

- "**string_lit**"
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
- _[expr]_ \- _[expr]_ <sub>prec = 2<sub>
- _[expr]_ \* _[expr]_ <sub>prec = 3<sub>
- _[expr]_ / _[expr]_ <sub>prec = 3<sub>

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

## Terminaux

**ident** &rarr; /nom de la variable/

**int_lit** &rarr; /nombre entier/

**string_lit** &rarr; /chaîne de caractères/
