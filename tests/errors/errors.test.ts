import { describe } from '@jest/globals';
import { rejects } from '../helpers/test.helper';

describe('compile errors give the line and column', () => {
  rejects(
    'unterminated string at the end of the file',
    'print("abc);',
    'unterminated string literal',
    [1, 7],
  );
  rejects(
    'unterminated string at the end of the line',
    'let a = 1;\nprint("abc);\nexit(a);',
    'unterminated string literal',
    [2, 7],
  );
  rejects(
    'unknown escape sequence',
    'print("a\\qb");',
    "unknown escape sequence '\\q'",
    [1, 9],
  );
  rejects(
    'integer literal above 2^64 - 1',
    'let a = 18446744073709551616;',
    'integer literal 18446744073709551616 does not fit in 64 bits (max 18446744073709551615)',
    [1, 9],
  );
  rejects(
    'unexpected character',
    'let a = 1;\nlet b = a # 2;',
    "unexpected character '#'",
    [2, 11],
  );
  rejects(
    'missing semicolon at the end of the file',
    'exit(1)',
    "expected ';'",
    [1, 8],
  );
  rejects(
    'missing semicolon before the next line',
    'let a = 1\nexit(a);',
    "expected ';'",
    [2, 1],
  );
  rejects(
    'missing closing parenthesis of exit',
    'exit(1;',
    "expected ')'",
    [1, 7],
  );
  rejects(
    'missing closing brace',
    'if (1) {\n  exit(1);\n',
    "expected '}'",
    [3, 1],
  );
  rejects('stray closing brace', 'exit(1);\n}', 'expected a statement', [2, 1]);
  rejects(
    'define needs a literal',
    'define a = b;',
    'expected a string or an integer literal',
    [1, 12],
  );
  rejects(
    'print of an undeclared identifier',
    'print(nope);',
    "undeclared identifier 'nope'",
    [1, 7],
  );
  rejects(
    'missing right operand',
    'exit(1 +);',
    'expected expression after operator',
    [1, 9],
  );
});
