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
  newline,
  equality,
  neq,
  else,
  const,
  define,
  string_lit,
  quotation_mark,
  while,
  for,
}

export type Token = {
  type: TokenType;
  value: string | null;
};
