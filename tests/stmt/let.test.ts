import { describe } from '@jest/globals';
import { program, rejects } from '../helpers/test.helper';

describe('let statement', () => {
  program('declares a variable', 'let x = 3;\nexit(x);', { code: 3 });
  program(
    'a variable of an inner scope is freed at its end',
    'let a = 1;\n{ let b = 2; a = a + b; }\nlet b = 10;\nexit(a + b);',
    { code: 13, asm: ['add $8, %rsp'] },
  );
  rejects(
    'its own name is not declared in its initializer',
    'let x = x + 1;',
    "undeclared identifier 'x'",
    [1, 9],
  );
  rejects(
    'cannot be declared twice',
    'let x = 1;\nlet x = 2;',
    "'x' is already declared",
    [2, 5],
  );
  rejects('needs a value', 'let x;', "expected '=' after 'x'", [1, 6]);
});
