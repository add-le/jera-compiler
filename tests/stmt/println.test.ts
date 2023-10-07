import { describe, expect, test } from '@jest/globals';
import { exec } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { promisify } from 'node:util';
import { v4 as uuidv4 } from 'uuid';
const execAsync = promisify(exec);

describe('print newline statement', () => {
  test.concurrent('should return Hello, World!', async () => {
    const uuid = uuidv4();
    writeFileSync(
      `tests/${uuid}.jera`,
      'define hello = "Hello, World!";\nprintln(hello);'
    );
    try {
      const { stdout } = await execAsync(
        `rm -rf tests/${uuid}.s && npx ts-node main.ts tests/${uuid}.jera && gcc -c tests/${uuid}.s -o tests/${uuid}.o && ld tests/${uuid}.o -o tests/${uuid}.out && ./tests/${uuid}.out`
      );
      expect(stdout).toStrictEqual('Hello, World!\0\n\0');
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
    writeFileSync(`tests/${uuid}.jera`, 'define nu = 999;\nprintln(nu);');
    try {
      const { stdout } = await execAsync(
        `rm -rf tests/${uuid}.s && npx ts-node main.ts tests/${uuid}.jera && gcc -c tests/${uuid}.s -o tests/${uuid}.o && ld tests/${uuid}.o -o tests/${uuid}.out && ./tests/${uuid}.out`
      );
      expect(stdout).toStrictEqual('999\0\n\0');
    } catch (error) {
      expect(true).toBe(false);
    } finally {
      await execAsync(
        `rm -rf tests/${uuid}.s && rm -rf tests/${uuid}.out && rm -rf tests/${uuid}.o && rm -rf tests/${uuid}.jera`
      );
    }
  });

  test.concurrent('should return Hi there !!', async () => {
    const uuid = uuidv4();
    writeFileSync(`tests/${uuid}.jera`, 'println("Hi there !!");');
    try {
      const { stdout } = await execAsync(
        `rm -rf tests/${uuid}.s && npx ts-node main.ts tests/${uuid}.jera && gcc -c tests/${uuid}.s -o tests/${uuid}.o && ld tests/${uuid}.o -o tests/${uuid}.out && ./tests/${uuid}.out`
      );
      expect(stdout).toStrictEqual('Hi there !!\0\n\0');
    } catch (error) {
      expect(true).toBe(false);
    } finally {
      await execAsync(
        `rm -rf tests/${uuid}.s && rm -rf tests/${uuid}.out && rm -rf tests/${uuid}.o && rm -rf tests/${uuid}.jera`
      );
    }
  });

  test.concurrent('should return 666', async () => {
    const uuid = uuidv4();
    writeFileSync(`tests/${uuid}.jera`, 'println(666);');
    try {
      const { stdout } = await execAsync(
        `rm -rf tests/${uuid}.s && npx ts-node main.ts tests/${uuid}.jera && gcc -c tests/${uuid}.s -o tests/${uuid}.o && ld tests/${uuid}.o -o tests/${uuid}.out && ./tests/${uuid}.out`
      );
      expect(stdout).toStrictEqual('666\0\n\0');
    } catch (error) {
      expect(true).toBe(false);
    } finally {
      await execAsync(
        `rm -rf tests/${uuid}.s && rm -rf tests/${uuid}.out && rm -rf tests/${uuid}.o && rm -rf tests/${uuid}.jera`
      );
    }
  });

  test.concurrent('should return 230', async () => {
    const uuid = uuidv4();
    writeFileSync(
      `tests/${uuid}.jera`,
      'let calcul = 0;\ncalcul++;\ncalcul*=2;\ncalcul+=228;\nprintln(calcul);'
    );
    try {
      const { stdout } = await execAsync(
        `rm -rf tests/${uuid}.s && npx ts-node main.ts tests/${uuid}.jera && gcc -c tests/${uuid}.s -o tests/${uuid}.o && ld libs/jera.io.o tests/${uuid}.o -o tests/${uuid}.out && ./tests/${uuid}.out`
      );
      // Remove remaining NULL terminator because io.print return 8bytes value
      expect(stdout.replaceAll('\0', '')).toStrictEqual('230\n');
    } catch (error) {
      expect(true).toBe(false);
    } finally {
      await execAsync(
        `rm -rf tests/${uuid}.s && rm -rf tests/${uuid}.out && rm -rf tests/${uuid}.o && rm -rf tests/${uuid}.jera`
      );
    }
  });
});
