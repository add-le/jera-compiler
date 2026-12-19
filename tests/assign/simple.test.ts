import { describe } from '@jest/globals';
import { program, rejects } from '../helpers/test.helper';

describe('assign variable', () => {
  program('a = 99', 'let a = 100;\na = 99;\nexit(a);', { code: 99 });
  program('a -= 1 and a /= 3', 'let a = 31;\na -= 1;\na /= 3;\nexit(a);', {
    code: 10,
  });
  program(
    'prefix and postfix ++ and --',
    'let a = 5;\nlet b = a++;\nlet c = --a;\nexit(b * 10 + c);',
    { code: 55 },
  );
  rejects(
    'needs a declared variable',
    'b = 1;',
    "undeclared identifier 'b'",
    [1, 1],
  );
});
