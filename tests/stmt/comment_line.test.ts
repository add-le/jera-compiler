import { describe } from '@jest/globals';
import { program } from '../helpers/test.helper';

describe('comment line statement', () => {
  program('skips the rest of the line', 'let a = 88;\n// exit(a);\nexit(66);', {
    code: 66,
  });
  program('after a statement', 'exit(7); // exit(8);', { code: 7 });
  program('at the end of the file, without a newline', 'exit(3);\n// end', {
    code: 3,
  });
  program('"//" inside a string is text', 'print("a // b");', {
    stdout: 'a // b',
  });
});
