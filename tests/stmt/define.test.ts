import { describe } from '@jest/globals';
import { program, rejects } from '../helpers/test.helper';

describe('define statement', () => {
  program(
    'string: prints Hello, World!',
    'define hello = "Hello, World!";\nprint(hello);',
    {
      stdout: 'Hello, World!',
    },
  );
  program('int: prints 999', 'define nu = 999;\nprint(nu);', { stdout: '999' });
  program('int: usable in exit()', 'define x = 5;\nexit(x);', {
    code: 5,
    asm: ['mov $5, %rax'],
  });
  program(
    'int: usable in expressions and conditions',
    'define limit = 3;\nlet i = 0;\nwhile (i < limit) { i++; }\nlet y = limit * 2 + i;\nexit(y);',
    { code: 9 },
  );
  program(
    'int above 2^32: keeps its 64-bit value',
    'define big = 8589934592;\nlet r = big / 4294967296;\nexit(r);',
    { code: 2 },
  );
  rejects(
    'string: cannot be used as a number',
    'define title = "Counting";\nexit(title);',
    "'title' is a string define and cannot be used as a number",
    [2, 6],
  );
  rejects(
    'cannot be assigned',
    'define x = 5;\nx = 6;',
    "cannot assign to 'x': it is a define",
    [2, 1],
  );
  rejects(
    'cannot be incremented',
    'define x = 5;\nx++;',
    "cannot modify 'x': it is a define",
    [2, 1],
  );
  rejects(
    'cannot be declared twice',
    'define x = 5;\nlet x = 1;',
    "'x' is already declared",
    [2, 5],
  );
});
