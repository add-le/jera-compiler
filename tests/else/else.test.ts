import { describe } from '@jest/globals';
import { program, rejects } from '../helpers/test.helper';

describe('else statement', () => {
  program(
    'runs the else branch: exits with 111',
    'let res = 60;\nif(0) {res = 99;} else {res = 111;}\nexit(res);',
    { code: 111 },
  );
  program(
    'skips the else branch: exits with 99',
    'let res = 60;\nif(1) {res = 99;} else {res = 111;}\nexit(res);',
    { code: 99 },
  );
  program(
    'else if chain',
    'let x = 2;\nif (x == 1) { exit(10); } else if (x == 2) { exit(20); } else { exit(30); }',
    { code: 20 },
  );
  rejects(
    'else without a scope is an error',
    'if (1) {exit(1);} else exit(2);',
    "expected '{' or 'if' after 'else'",
    [1, 24],
  );
  rejects(
    'else at the end of the file is an error',
    'if (1) {exit(1);} else',
    "expected '{' or 'if' after 'else'",
    [1, 23],
  );
});
