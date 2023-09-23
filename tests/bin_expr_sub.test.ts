import { describe, expect, test } from '@jest/globals';
import { exec } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { promisify } from 'node:util';
import { v4 as uuidv4 } from 'uuid';
const execAsync = promisify(exec);

interface ErrorCode extends Error {
  code: number;
}

describe('bin_expr_sub', () => {
  test.concurrent('int_lit: should return 56', async () => {
    const uuid = uuidv4();
    writeFileSync(`tests/${uuid}.jera`, 'let my_var = 66 - 10;\nexit(my_var);');
    try {
      await execAsync(
        `rm -rf tests/${uuid}.s && npx ts-node main.ts tests/${uuid}.jera && gcc -c tests/${uuid}.s -o tests/${uuid}.o && ld tests/${uuid}.o -o tests/${uuid}.out && ./tests/${uuid}.out`
      );
      expect(true).toBe(false);
    } catch (error) {
      const err = <ErrorCode>error;
      expect(err.code).toStrictEqual(56);
    } finally {
      await execAsync(
        `rm -rf tests/${uuid}.s && rm -rf tests/${uuid}.out && rm -rf tests/${uuid}.o && rm -rf tests/${uuid}.jera`
      );
    }
  });

  test.concurrent('ident: should return 88', async () => {
    const uuid = uuidv4();
    writeFileSync(
      `tests/${uuid}.jera`,
      'let a = 188;\nlet b = 100;\nexit(a - b);'
    );
    try {
      await execAsync(
        `rm -rf tests/${uuid}.s && npx ts-node main.ts tests/${uuid}.jera && gcc -c tests/${uuid}.s -o tests/${uuid}.o && ld tests/${uuid}.o -o tests/${uuid}.out && ./tests/${uuid}.out`
      );
      expect(true).toBe(false);
    } catch (error) {
      const err = <ErrorCode>error;
      expect(err.code).toStrictEqual(88);
    } finally {
      await execAsync(
        `rm -rf tests/${uuid}.s && rm -rf tests/${uuid}.out && rm -rf tests/${uuid}.o && rm -rf tests/${uuid}.jera`
      );
    }
  });

  test.concurrent('int_lit & ident: should return 36', async () => {
    const uuid = uuidv4();
    writeFileSync(
      `tests/${uuid}.jera`,
      'let my_var = 64;\nexit(100 - my_var);'
    );
    try {
      await execAsync(
        `rm -rf tests/${uuid}.s && npx ts-node main.ts tests/${uuid}.jera && gcc -c tests/${uuid}.s -o tests/${uuid}.o && ld tests/${uuid}.o -o tests/${uuid}.out && ./tests/${uuid}.out`
      );
      expect(true).toBe(false);
    } catch (error) {
      const err = <ErrorCode>error;
      expect(err.code).toStrictEqual(36);
    } finally {
      await execAsync(
        `rm -rf tests/${uuid}.s && rm -rf tests/${uuid}.out && rm -rf tests/${uuid}.o && rm -rf tests/${uuid}.jera`
      );
    }
  });
});
