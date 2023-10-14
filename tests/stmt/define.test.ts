import { describe, expect, test } from '@jest/globals';
import { v4 as uuidv4 } from 'uuid';
import { executeJeraScript, removeResidualFiles } from '../helpers/test.helper';

describe('define statement', () => {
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
});
