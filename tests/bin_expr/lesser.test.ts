import { describe } from '@jest/globals';
import { program } from '../helpers/test.helper';

describe('bin_expr_lesser and lesser_equal', () => {
  program('10 < 20 is true', 'exit(10 < 20);', { code: 1 });
  program('20 < 20 is false', 'exit(20 < 20);', { code: 0 });
  program('20 <= 20 is true', 'exit(20 <= 20);', { code: 1 });
  program('30 <= 20 is false', 'exit(30 <= 20);', { code: 0 });
});
