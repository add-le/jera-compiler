import { afterAll, describe, expect, test } from '@jest/globals';
import { v4 as uuidv4 } from 'uuid';
import { executeJeraScript, removeResidualFiles } from '../helpers/test.helper';

describe('print statement', () => {
  const output_files: string[] = [];

  afterAll(async () => {
    await removeResidualFiles(output_files);
  });

  test.concurrent('should return Hello, World!', async () => {
    const uuid = uuidv4();
    output_files.push(uuid);
    const source: string = 'define hello = "Hello, World!";\nprint(hello);';

    try {
      const { stdout } = await executeJeraScript(source, uuid);
      expect(stdout).toStrictEqual('Hello, World!\0');
    } catch (error) {
      expect(true).toBe(false);
    }
  });

  test.concurrent('should return 999', async () => {
    const uuid = uuidv4();
    output_files.push(uuid);
    const source: string = 'define nu = 999;\nprint(nu);';

    try {
      const { stdout } = await executeJeraScript(source, uuid);
      expect(stdout).toStrictEqual('999\0');
    } catch (error) {
      expect(true).toBe(false);
    }
  });

  test.concurrent('should return Hi there !!', async () => {
    const uuid = uuidv4();
    output_files.push(uuid);
    const source: string = 'print("Hi there !!");';

    try {
      const { stdout } = await executeJeraScript(source, uuid);
      expect(stdout).toStrictEqual('Hi there !!\0');
    } catch (error) {
      expect(true).toBe(false);
    }
  });

  test.concurrent('should return 666', async () => {
    const uuid = uuidv4();
    output_files.push(uuid);
    const source: string = 'print(666);';

    try {
      const { stdout } = await executeJeraScript(source, uuid);
      expect(stdout).toStrictEqual('666\0');
    } catch (error) {
      expect(true).toBe(false);
    }
  });

  test.concurrent('should return 230', async () => {
    const uuid = uuidv4();
    output_files.push(uuid);
    const source: string =
      'let calcul = 0;\ncalcul++;\ncalcul*=2;\ncalcul+=228;\nprint(calcul);';

    try {
      const { stdout } = await executeJeraScript(source, uuid);
      // Remove remaining NULL terminator because io.print return 8bytes value
      expect(stdout.replaceAll('\0', '')).toStrictEqual('230');
    } catch (error) {
      expect(true).toBe(false);
    }
  });
});
