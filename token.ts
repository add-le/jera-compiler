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
}

export type Token = {
  type: TokenType;
  value: string | null;
};
