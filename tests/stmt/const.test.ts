import { describe } from '@jest/globals';
import { program, rejects } from '../helpers/test.helper';

describe('const statement', () => {
  program('declares a constant', 'const x = 7;\nexit(x);', { code: 7 });
  program(
    'can be computed from variables',
    'let a = 4;\nconst twice = a * 2;\na = 1;\nexit(twice + a);',
    { code: 9 },
  );
  program(
    'belongs to its scope',
    'let total = 0;\nwhile (total < 6) { const step = 2; total += step; }\nexit(total);',
    { code: 6 },
  );
  rejects(
    'cannot be assigned',
    'const x = 1;\nx = 2;',
    "cannot assign to 'x': it is a constant",
    [2, 1],
  );
  rejects(
    'cannot be added to',
    'const x = 1;\nx += 2;',
    "cannot assign to 'x': it is a constant",
    [2, 1],
  );
  rejects(
    'cannot be divided',
    'const x = 4;\nx /= 2;',
    "cannot assign to 'x': it is a constant",
    [2, 1],
  );
  rejects(
    'cannot be post-incremented',
    'const x = 1;\nx++;',
    "cannot modify 'x': it is a constant",
    [2, 1],
  );
  rejects(
    'cannot be pre-decremented',
    'const x = 1;\n--x;',
    "cannot modify 'x': it is a constant",
    [2, 3],
  );
  rejects(
    'cannot be the counter of a for loop',
    'for (const i = 0; i < 3; i++) {}',
    "cannot modify 'i': it is a constant",
    [1, 26],
  );
  rejects(
    'its own name is not declared in its initializer',
    'const x = x;',
    "undeclared identifier 'x'",
    [1, 11],
  );
});
