import { describe } from '@jest/globals';
import { program } from '../helpers/test.helper';

describe('bin_expr_add', () => {
  program('int_lit: 11 + 22', 'let my_var = 11 + 22;\nexit(my_var);', {
    code: 33,
  });
  program('ident: a + b', 'let a = 18;\nlet b = 10;\nexit(a + b);', {
    code: 28,
  });
  program('int_lit & ident', 'let my_var = 14;\nexit(100 + my_var);', {
    code: 114,
  });
  program('precedence and parentheses', 'exit((2 + 3) * 4 + 6 / 2);', {
    code: 23,
  });
});
