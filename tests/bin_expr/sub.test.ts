import { describe } from '@jest/globals';
import { program } from '../helpers/test.helper';

describe('bin_expr_sub', () => {
  program('int_lit: 66 - 10', 'let my_var = 66 - 10;\nexit(my_var);', {
    code: 56,
  });
  program('ident: a - b', 'let a = 188;\nlet b = 100;\nexit(a - b);', {
    code: 88,
  });
  program('int_lit & ident', 'let my_var = 64;\nexit(100 - my_var);', {
    code: 36,
  });
  program('left to right', 'exit(20 - 5 - 3);', { code: 12 });
});
