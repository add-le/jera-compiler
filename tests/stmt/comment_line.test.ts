import { describe, expect, test } from '@jest/globals';
import { exec } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { promisify } from 'node:util';
import { v4 as uuidv4 } from 'uuid';
const execAsync = promisify(exec);

interface ErrorCode extends Error {
  code: number;
}

describe('comment line statement', () => {
  test.concurrent('should return 66', async () => {
    const uuid = uuidv4();
    writeFileSync(`tests/${uuid}.jera`, 'let a = 88;\n// exit(a);\nexit(66);');
    try {
      await execAsync(
        `rm -rf tests/${uuid}.s && npx ts-node main.ts tests/${uuid}.jera && gcc -c tests/${uuid}.s -o tests/${uuid}.o && ld tests/${uuid}.o -o tests/${uuid}.out && ./tests/${uuid}.out`
      );
      expect(true).toBe(false);
    } catch (error) {
      const err = <ErrorCode>error;
      expect(err.code).toStrictEqual(66);
    } finally {
      await execAsync(
        `rm -rf tests/${uuid}.s && rm -rf tests/${uuid}.out && rm -rf tests/${uuid}.o && rm -rf tests/${uuid}.jera`
      );
    }
  });
});
