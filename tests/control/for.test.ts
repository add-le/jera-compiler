import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe } from '@jest/globals';
import { program, rejects, ROOT } from '../helpers/test.helper';

describe('for statement', () => {
  program(
    'sums 1 to 10',
    'let sum = 0;\nfor (let i = 1; i <= 10; i++) { sum += i; }\nexit(sum);',
    { code: 55 },
  );
  program('prints each step', 'for (let i = 0; i < 3; i++) { println(i); }', {
    stdout: '0\n1\n2\n',
  });
  program(
    'without init and step',
    'let i = 0;\nfor (; i < 4;) { i += 2; }\nexit(i);',
    { code: 4 },
  );
  program(
    'with an assignment as init and step',
    'let i = 9;\nlet n = 0;\nfor (i = 0; i < 6; i += 3) { n++; }\nexit(n * 10 + i);',
    { code: 26 },
  );
  program(
    'nested loops with variables in the body',
    'let total = 0;\nfor (let i = 0; i < 3; i++) {\n  for (let j = 0; j < 4; j++) { let one = 1; total += one; }\n}\nexit(total);',
    { code: 12 },
  );
  program(
    'the counter can be declared again after the loop',
    'for (let i = 0; i < 2; i++) {}\nlet i = 40;\nexit(i + 2);',
    { code: 42 },
  );
  rejects(
    'the counter is not visible after the loop',
    'for (let i = 0; i < 2; i++) {}\nexit(i);',
    "undeclared identifier 'i'",
    [2, 6],
  );
  rejects(
    'the step cannot declare a variable',
    'for (let i = 0; i < 2; let j = 1) {}',
    'expected an assignment or an expression',
    [1, 24],
  );
  rejects(
    'needs a condition',
    'for (let i = 0; ; i++) {}',
    "expected the loop condition of 'for'",
    [1, 17],
  );
  program(
    'test.jera, the sample of the repository',
    readFileSync(join(ROOT, 'test.jera'), 'utf8'),
    { stdout: '0\n1\n2\n3\n4\n5\n6\n7\n8\n9\n' },
  );
});
