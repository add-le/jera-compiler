import { describe } from '@jest/globals';
import { program } from '../helpers/test.helper';

describe('bin_expr_greater_equal', () => {
  program(
    '10 >= 20 is false',
    'let comp = 10 >= 20;\nif (comp) {exit(10);}\nexit(5);',
    { code: 5 },
  );
  program(
    '20 >= 20 is true',
    'let comp = 20 >= 20;\nif (comp) {exit(5);}\nexit(10);',
    { code: 5 },
  );
  program(
    '30 >= 20 is true',
    'let comp = 30 >= 20;\nif (comp) {exit(5);}\nexit(10);',
    { code: 5 },
  );
});
