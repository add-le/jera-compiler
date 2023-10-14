import { describe, expect, test } from '@jest/globals';
import { v4 as uuidv4 } from 'uuid';
import { executeJeraScript, removeResidualFiles } from '../helpers/test.helper';

interface ErrorCode extends Error {
  code: number;
}

describe('assign variable', () => {
  const output_files: string[] = [];

  afterAll(async () => {
    await removeResidualFiles(output_files);
  });

  test.concurrent('should return 99', async () => {
    const uuid = uuidv4();
    output_files.push(uuid);
    const source: string = 'let a = 100;\na = 99;\nexit(a);';
    try {
      await executeJeraScript(source, uuid);
      expect(true).toBe(false);
    } catch (error) {
      const err = <ErrorCode>error;
      expect(err.code).toStrictEqual(99);
    }
  });
});
