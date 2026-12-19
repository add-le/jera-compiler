import { describe } from '@jest/globals';
import { program, rejects } from '../helpers/test.helper';

describe('multilines comment statement', () => {
  program('skips several lines', '/* let a = 30;\nexit(a); */\nexit(21);', {
    code: 21,
  });
  program('may contain "//"', '/* a // b */ exit(3);', { code: 3 });
  program('inside a statement', 'exit(/* 1 */ 4);', { code: 4 });
  program('"/*" inside a string is text', 'print("/* not a comment */");', {
    stdout: '/* not a comment */',
  });
  rejects(
    'an unterminated comment is an error',
    'exit(1);\n/* no end',
    'unterminated comment',
    [2, 1],
  );
});
