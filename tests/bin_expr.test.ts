import { describe, expect, it } from '@jest/globals';
import { exec } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { promisify } from 'node:util';
const execAsync = promisify(exec);

interface ErrorCode extends Error {
  code: number;
}

describe('bin_expr_add', () => {
  it('int_lit: should return 33', async () => {
    writeFileSync('tests/jest.jera', 'let my_var = 11 + 22;\nexit(my_var);');
    try {
      await execAsync(
        'rm -rf tests/jest.s && npx ts-node main.ts tests/jest.jera && gcc -c tests/jest.s -o tests/jest.o && ld tests/jest.o -o tests/jest.out && ./tests/jest.out'
      );
      expect(true).toBe(false);
    } catch (error) {
      const err = <ErrorCode>error;
      expect(err.code).toStrictEqual(33);
    }
  });

  it('ident: should return 28', async () => {
    writeFileSync('tests/jest.jera', 'let a = 18;\nlet b = 10;\nexit(a + b);');
    try {
      await execAsync(
        'rm -rf tests/jest.s && npx ts-node main.ts tests/jest.jera && gcc -c tests/jest.s -o tests/jest.o && ld tests/jest.o -o tests/jest.out && ./tests/jest.out'
      );
      expect(true).toBe(false);
    } catch (error) {
      const err = <ErrorCode>error;
      expect(err.code).toStrictEqual(28);
    }
  });

  it('int_lit & ident: should return 114', async () => {
    writeFileSync('tests/jest.jera', 'let my_var = 14;\nexit(100 + my_var);');
    try {
      await execAsync(
        'rm -rf tests/jest.s && npx ts-node main.ts tests/jest.jera && gcc -c tests/jest.s -o tests/jest.o && ld tests/jest.o -o tests/jest.out && ./tests/jest.out'
      );
      expect(true).toBe(false);
    } catch (error) {
      const err = <ErrorCode>error;
      expect(err.code).toStrictEqual(114);
    }
  });
});

describe('bin_expr_sub', () => {
  it('int_lit: should return 56', async () => {
    writeFileSync('tests/jest.jera', 'let my_var = 66 - 10;\nexit(my_var);');
    try {
      await execAsync(
        'rm -rf tests/jest.s && npx ts-node main.ts tests/jest.jera && gcc -c tests/jest.s -o tests/jest.o && ld tests/jest.o -o tests/jest.out && ./tests/jest.out'
      );
      expect(true).toBe(false);
    } catch (error) {
      const err = <ErrorCode>error;
      expect(err.code).toStrictEqual(56);
    }
  });

  it('ident: should return 88', async () => {
    writeFileSync(
      'tests/jest.jera',
      'let a = 188;\nlet b = 100;\nexit(a - b);'
    );
    try {
      await execAsync(
        'rm -rf tests/jest.s && npx ts-node main.ts tests/jest.jera && gcc -c tests/jest.s -o tests/jest.o && ld tests/jest.o -o tests/jest.out && ./tests/jest.out'
      );
      expect(true).toBe(false);
    } catch (error) {
      const err = <ErrorCode>error;
      expect(err.code).toStrictEqual(88);
    }
  });

  it('int_lit & ident: should return 36', async () => {
    writeFileSync('tests/jest.jera', 'let my_var = 64;\nexit(100 - my_var);');
    try {
      await execAsync(
        'rm -rf tests/jest.s && npx ts-node main.ts tests/jest.jera && gcc -c tests/jest.s -o tests/jest.o && ld tests/jest.o -o tests/jest.out && ./tests/jest.out'
      );
      expect(true).toBe(false);
    } catch (error) {
      const err = <ErrorCode>error;
      expect(err.code).toStrictEqual(36);
    }
  });
});

describe('bin_expr_greater', () => {
  it('int_lit: should return 50', async () => {
    writeFileSync('tests/jest.jera', 'if(200 > 100){exit(50);}\nexit(10);');
    try {
      await execAsync(
        'rm -rf tests/jest.s && npx ts-node main.ts tests/jest.jera && gcc -c tests/jest.s -o tests/jest.o && ld tests/jest.o -o tests/jest.out && ./tests/jest.out'
      );
      expect(true).toBe(false);
    } catch (error) {
      const err = <ErrorCode>error;
      expect(err.code).toStrictEqual(50);
    }
  });

  it('ident: should return 88', async () => {
    writeFileSync(
      'tests/jest.jera',
      'let var_a = 11;\nlet var_b = 33;\nif(var_a > var_b){exit(22);}\nexit(88);'
    );
    try {
      await execAsync(
        'rm -rf tests/jest.s && npx ts-node main.ts tests/jest.jera && gcc -c tests/jest.s -o tests/jest.o && ld tests/jest.o -o tests/jest.out && ./tests/jest.out'
      );
      expect(true).toBe(false);
    } catch (error) {
      const err = <ErrorCode>error;
      expect(err.code).toStrictEqual(88);
    }
  });

  it('should return 5', async () => {
    writeFileSync(
      'tests/jest.jera',
      'let comp = 20 > 20;\nif (comp) {exit(10);}\nexit(5);'
    );
    try {
      await execAsync(
        'rm -rf tests/jest.s && npx ts-node main.ts tests/jest.jera && gcc -c tests/jest.s -o tests/jest.o && ld tests/jest.o -o tests/jest.out && ./tests/jest.out'
      );
      expect(true).toBe(false);
    } catch (error) {
      const err = <ErrorCode>error;
      expect(err.code).toStrictEqual(5);
    }
  });
});

describe('bin_expr_greater_equal', () => {
  it('should return 5', async () => {
    writeFileSync(
      'tests/jest.jera',
      'let comp = 10 >= 20;\nif (comp) {exit(10);}\nexit(5);'
    );
    try {
      await execAsync(
        'rm -rf tests/jest.s && npx ts-node main.ts tests/jest.jera && gcc -c tests/jest.s -o tests/jest.o && ld tests/jest.o -o tests/jest.out && ./tests/jest.out'
      );
      expect(true).toBe(false);
    } catch (error) {
      const err = <ErrorCode>error;
      expect(err.code).toStrictEqual(5);
    }
  });

  it('should return 5', async () => {
    writeFileSync(
      'tests/jest.jera',
      'let comp = 20 >= 20;\nif (comp) {exit(5);}\nexit(10);'
    );
    try {
      await execAsync(
        'rm -rf tests/jest.s && npx ts-node main.ts tests/jest.jera && gcc -c tests/jest.s -o tests/jest.o && ld tests/jest.o -o tests/jest.out && ./tests/jest.out'
      );
      expect(true).toBe(false);
    } catch (error) {
      const err = <ErrorCode>error;
      expect(err.code).toStrictEqual(5);
    }
  });

  it('should return 5', async () => {
    writeFileSync(
      'tests/jest.jera',
      'let comp = 30 >= 20;\nif (comp) {exit(5);}\nexit(10);'
    );
    try {
      await execAsync(
        'rm -rf tests/jest.s && npx ts-node main.ts tests/jest.jera && gcc -c tests/jest.s -o tests/jest.o && ld tests/jest.o -o tests/jest.out && ./tests/jest.out'
      );
      expect(true).toBe(false);
    } catch (error) {
      const err = <ErrorCode>error;
      expect(err.code).toStrictEqual(5);
    }
  });
});
