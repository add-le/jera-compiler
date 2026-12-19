import { describe } from '@jest/globals';
import { program } from '../helpers/test.helper';

describe('if statement', () => {
  program('true condition: exits with 111', 'if(1) {exit(111);} exit(99);', {
    code: 111,
  });
  program('false condition: exits with 99', 'if(0) {exit(111);} exit(99);', {
    code: 99,
  });
});
