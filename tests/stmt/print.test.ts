import { describe } from '@jest/globals';
import { program } from '../helpers/test.helper';

describe('print statement', () => {
  program(
    'define string: writes Hello, World! and no NUL byte',
    'define hello = "Hello, World!";\nprint(hello);',
    {
      stdout: 'Hello, World!',
      asm: ['.ascii "Hello, World!"', 'str0_len = . - str0'],
    },
  );
  program('define int: writes 999', 'define nu = 999;\nprint(nu);', {
    stdout: '999',
  });
  program('string literal: writes Hi there !!', 'print("Hi there !!");', {
    stdout: 'Hi there !!',
  });
  program('int literal: writes 666', 'print(666);', { stdout: '666' });
  program(
    'escaped newlines: writes the 4 bytes of "a\\nb\\n"',
    'print("a\\nb\\n");',
    { stdout: 'a\nb\n', asm: ['.ascii "a\\012b\\012"'] },
  );
  program('UTF-8: writes the 4 bytes of "éé"', 'print("éé");', {
    stdout: 'éé',
    asm: ['.ascii "\\303\\251\\303\\251"'],
  });
  program('a digit after an escaped byte stays a digit', 'print("é1\\t2");', {
    stdout: 'é1\t2',
  });
  program('escapes: quote, backslash, tab', 'print("say \\"hi\\"\\t\\\\o/");', {
    stdout: 'say "hi"\t\\o/',
  });
  program('empty string: writes nothing', 'print("");', { stdout: '' });
  program('a URL is not a comment', 'print("http://x");', {
    stdout: 'http://x',
  });
});

describe('print of a variable (io.print)', () => {
  program(
    'writes 230, one byte per digit',
    'let calcul = 0;\ncalcul++;\ncalcul*=2;\ncalcul+=228;\nprint(calcul);',
    { stdout: '230', asm: ['call io.print'] },
  );
  program('writes 0', 'let zero = 0;\nprint(zero);', { stdout: '0' });
  program('writes 10', 'let ten = 10;\nprint(ten);', { stdout: '10' });
  program(
    'writes the largest 64-bit value',
    'let max = 18446744073709551615;\nprint(max);',
    { stdout: '18446744073709551615' },
  );
  program(
    'writes a value above 2^32',
    'let big = 4294967296 * 3;\nprint(big);',
    {
      stdout: '12884901888',
    },
  );
  program('writes a const', 'const answer = 42;\nprint(answer);', {
    stdout: '42',
  });
});
