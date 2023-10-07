import { describe, expect, test } from '@jest/globals';
import { exec } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { promisify } from 'node:util';
import { v4 as uuidv4 } from 'uuid';
const execAsync = promisify(exec);

describe('define statement', () => {
  test.concurrent('should return Hello, World!', async () => {
    const uuid = uuidv4();
    writeFileSync(
      `tests/${uuid}.jera`,
      'define hello = "Hello, World!";\nprint(hello);'
    );
    try {
      const { stdout } = await execAsync(
        `rm -rf tests/${uuid}.s && npx ts-node main.ts tests/${uuid}.jera && gcc -c tests/${uuid}.s -o tests/${uuid}.o && ld tests/${uuid}.o -o tests/${uuid}.out && ./tests/${uuid}.out`
      );
      expect(stdout).toStrictEqual('Hello, World!\0');
    } catch (error) {
      expect(true).toBe(false);
    } finally {
      await execAsync(
        `rm -rf tests/${uuid}.s && rm -rf tests/${uuid}.out && rm -rf tests/${uuid}.o && rm -rf tests/${uuid}.jera`
      );
    }
  });

  test.concurrent('should return 999', async () => {
    const uuid = uuidv4();
    writeFileSync(`tests/${uuid}.jera`, 'define nu = 999;\nprint(nu);');
    try {
      const { stdout } = await execAsync(
        `rm -rf tests/${uuid}.s && npx ts-node main.ts tests/${uuid}.jera && gcc -c tests/${uuid}.s -o tests/${uuid}.o && ld tests/${uuid}.o -o tests/${uuid}.out && ./tests/${uuid}.out`
      );
      expect(stdout).toStrictEqual('999\0');
    } catch (error) {
      expect(true).toBe(false);
    } finally {
      await execAsync(
        `rm -rf tests/${uuid}.s && rm -rf tests/${uuid}.out && rm -rf tests/${uuid}.o && rm -rf tests/${uuid}.jera`
      );
    }
  });
});
