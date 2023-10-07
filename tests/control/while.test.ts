import { describe, expect, test } from '@jest/globals';
import { exec } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { promisify } from 'node:util';
import { v4 as uuidv4 } from 'uuid';
const execAsync = promisify(exec);

describe('while statement', () => {
  test.concurrent('should return 100', async () => {
    const uuid = uuidv4();
    writeFileSync(
      `tests/${uuid}.jera`,
      'let i = 0;\n while(i < 100) {i++;}\nprint(i);'
    );
    try {
      const { stdout } = await execAsync(
        `rm -rf tests/${uuid}.s && npx ts-node main.ts tests/${uuid}.jera && gcc -c tests/${uuid}.s -o tests/${uuid}.o && ld libs/jera.io.o tests/${uuid}.o -o tests/${uuid}.out && ./tests/${uuid}.out`
      );
      // Remove remaining NULL terminator because io.print return 8bytes value
      expect(stdout.replaceAll('\0', '')).toStrictEqual('100');
    } catch (error) {
      console.log(error);
      expect(true).toBe(false);
    } finally {
      await execAsync(
        `rm -rf tests/${uuid}.s && rm -rf tests/${uuid}.out && rm -rf tests/${uuid}.o && rm -rf tests/${uuid}.jera`
      );
    }
  });
});
