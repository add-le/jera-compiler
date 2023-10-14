import { describe, expect, test } from '@jest/globals';
import { v4 as uuidv4 } from 'uuid';
import { executeJeraScript, removeResidualFiles } from '../helpers/test.helper';

describe('while statement', () => {
  const output_files: string[] = [];

  afterAll(async () => {
    await removeResidualFiles(output_files);
  });

  test.concurrent('should return 100', async () => {
    const uuid = uuidv4();
    output_files.push(uuid);
    const source: string = 'let i = 0;\n while(i < 100) {i++;}\nprint(i);';
    try {
      const { stdout } = await executeJeraScript(source, uuid);
      // Remove remaining NULL terminator because io.print return 8bytes value
      expect(stdout.replaceAll('\0', '')).toStrictEqual('100');
    } catch (error) {
      console.log(error);
      expect(true).toBe(false);
    }
  });
});
