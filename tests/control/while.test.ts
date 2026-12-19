import { describe } from '@jest/globals';
import { program } from '../helpers/test.helper';

describe('while statement', () => {
  program('counts to 100', 'let i = 0;\n while(i < 100) {i++;}\nprint(i);', {
    stdout: '100',
  });
  program(
    'never runs a false loop',
    'let i = 5;\nwhile (0) { i = 1; }\nexit(i);',
    {
      code: 5,
    },
  );
});
