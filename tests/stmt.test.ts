import { describe, expect, it } from '@jest/globals';
import { exec } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { promisify } from 'node:util';
const execAsync = promisify(exec);

interface ErrorCode extends Error {
  code: number;
}

describe('exit statement', () => {
  it('int_lit: should return 111', async () => {
    writeFileSync('tests/jest.jera', 'exit(111);');
    try {
      await execAsync(
        'rm -rf tests/jest.s && npx ts-node main.ts tests/jest.jera && gcc -c tests/jest.s -o tests/jest.o && ld tests/jest.o -o tests/jest.out && ./tests/jest.out'
      );
      expect(true).toBe(false);
    } catch (error) {
      const err = <ErrorCode>error;
      expect(err.code).toStrictEqual(111);
    }
  });

  it('ident: should return 66', async () => {
    writeFileSync('tests/jest.jera', 'let my_var = 66;\nexit(my_var);');
    try {
      await execAsync(
        'rm -rf tests/jest.s && npx ts-node main.ts tests/jest.jera && gcc -c tests/jest.s -o tests/jest.o && ld tests/jest.o -o tests/jest.out && ./tests/jest.out'
      );
      expect(true).toBe(false);
    } catch (error) {
      const err = <ErrorCode>error;
      expect(err.code).toStrictEqual(66);
    }
  });
});

describe('comment line statement', () => {
  it('should return 66', async () => {
    writeFileSync('tests/jest.jera', 'let a = 88;\n// exit(a);\nexit(66);');
    try {
      await execAsync(
        'rm -rf tests/jest.s && npx ts-node main.ts tests/jest.jera && gcc -c tests/jest.s -o tests/jest.o && ld tests/jest.o -o tests/jest.out && ./tests/jest.out'
      );
      expect(true).toBe(false);
    } catch (error) {
      const err = <ErrorCode>error;
      expect(err.code).toStrictEqual(66);
    }
  });
});

describe('multilines comment statement', () => {
  it('should return 21', async () => {
    writeFileSync('tests/jest.jera', '/* let a = 30;\nexit(a); */\nexit(21);');
    try {
      await execAsync(
        'rm -rf tests/jest.s && npx ts-node main.ts tests/jest.jera && gcc -c tests/jest.s -o tests/jest.o && ld tests/jest.o -o tests/jest.out && ./tests/jest.out'
      );
      expect(true).toBe(false);
    } catch (error) {
      const err = <ErrorCode>error;
      expect(err.code).toStrictEqual(21);
    }
  });
});

describe('assign variable', () => {
  it('should return 99', async () => {
    writeFileSync('tests/jest.jera', 'let a = 100;\na = 99;\nexit(a);');
    try {
      await execAsync(
        'rm -rf tests/jest.s && npx ts-node main.ts tests/jest.jera && gcc -c tests/jest.s -o tests/jest.o && ld tests/jest.o -o tests/jest.out && ./tests/jest.out'
      );
      expect(true).toBe(false);
    } catch (error) {
      const err = <ErrorCode>error;
      expect(err.code).toStrictEqual(99);
    }
  });
});
