import { describe } from '@jest/globals';
import { program } from '../helpers/test.helper';

describe('bin_expr_greater', () => {
  program('int_lit: 200 > 100', 'if(200 > 100){exit(50);}\nexit(10);', {
    code: 50,
  });
  program(
    'ident: 11 > 33 is false',
    'let var_a = 11;\nlet var_b = 33;\nif(var_a > var_b){exit(22);}\nexit(88);',
    { code: 88 },
  );
  program(
    '20 > 20 is false',
    'let comp = 20 > 20;\nif (comp) {exit(10);}\nexit(5);',
    { code: 5 },
  );
});
