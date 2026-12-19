import { Position } from './errors';

export enum TokenType {
  exit,
  int_lit,
  semi_colon,
  ident,
  eq,
  let,
  par_open,
  par_close,
  plus,
  minus,
  star,
  slash,
  curly_open,
  curly_close,
  if,
  print,
  println,
  greater,
  lesser,
  greater_equal,
  lesser_equal,
  equality,
  neq,
  else,
  const,
  define,
  string_lit,
  while,
  for,
}

export type Token = {
  type: TokenType;
  /** Identifier name, digits of an integer, or decoded text of a string. */
  value: string | null;
  position: Position;
};
