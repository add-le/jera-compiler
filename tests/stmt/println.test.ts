import { describe } from '@jest/globals';
import { program } from '../helpers/test.helper';

describe('print newline statement', () => {
  program(
    'define string: writes Hello, World! and one newline',
    'define hello = "Hello, World!";\nprintln(hello);',
    { stdout: 'Hello, World!\n' },
  );
  program(
    'define int: writes 999 and one newline',
    'define nu = 999;\nprintln(nu);',
    {
      stdout: '999\n',
    },
  );
  program(
    'string literal: writes Hi there !! and one newline',
    'println("Hi there !!");',
    {
      stdout: 'Hi there !!\n',
    },
  );
  program('int literal: writes 666 and one newline', 'println(666);', {
    stdout: '666\n',
  });
  program(
    'variable: writes 230 and one newline',
    'let calcul = 0;\ncalcul++;\ncalcul*=2;\ncalcul+=228;\nprintln(calcul);',
    { stdout: '230\n' },
  );
  program('empty string: writes only the newline', 'println("");', {
    stdout: '\n',
  });
});
