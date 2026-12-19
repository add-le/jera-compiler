import { describe } from '@jest/globals';
import { program } from '../helpers/test.helper';

describe('bin_expr_equality', () => {
  program(
    '10 == 20 is false',
    'let comp = 10 == 20;\nif (comp) {exit(10);}\nexit(5);',
    { code: 5 },
  );
  program(
    '10 == 10 is true',
    'let comp = 10 == 10;\nif (comp) {exit(5);}\nexit(10);',
    { code: 5 },
  );
});
