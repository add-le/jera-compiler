import { describe } from '@jest/globals';
import { program } from '../helpers/test.helper';

describe('exit statement', () => {
  program('int_lit: exits with 111', 'exit(111);', { code: 111 });
  program('ident: exits with 66', 'let my_var = 66;\nexit(my_var);', {
    code: 66,
  });
  program('no exit: exits with 0', 'let a = 1;', { code: 0 });
});
