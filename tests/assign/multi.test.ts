import { describe } from '@jest/globals';
import { program } from '../helpers/test.helper';

describe('assign_multi', () => {
  program('a *= 4+2*2', 'let a = 11;\na *= 4+2*2;\nexit(a);', { code: 88 });
});
