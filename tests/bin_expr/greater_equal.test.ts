import { describe, expect, test } from '@jest/globals';
import { v4 as uuidv4 } from 'uuid';
import { executeJeraScript, removeResidualFiles } from '../helpers/test.helper';

interface ErrorCode extends Error {
  code: number;
}

describe('bin_expr_greater_equal', () => {
  const output_files: string[] = [];

  afterAll(async () => {
    await removeResidualFiles(output_files);
  });

  test.concurrent('should return 5', async () => {
    const uuid = uuidv4();
    output_files.push(uuid);
    const source: string =
      'let comp = 10 >= 20;\nif (comp) {exit(10);}\nexit(5);';
    try {
      await executeJeraScript(source, uuid);
      expect(true).toBe(false);
    } catch (error) {
      const err = <ErrorCode>error;
      expect(err.code).toStrictEqual(5);
    }
  });

  test.concurrent('should return 5', async () => {
    const uuid = uuidv4();
    output_files.push(uuid);
    const source: string =
      'let comp = 20 >= 20;\nif (comp) {exit(5);}\nexit(10);';
    try {
      await executeJeraScript(source, uuid);
      expect(true).toBe(false);
    } catch (error) {
      const err = <ErrorCode>error;
      expect(err.code).toStrictEqual(5);
    }
  });

  test.concurrent('should return 5', async () => {
    const uuid = uuidv4();
    output_files.push(uuid);
    const source: string =
      'let comp = 30 >= 20;\nif (comp) {exit(5);}\nexit(10);';
    try {
      await executeJeraScript(source, uuid);
      expect(true).toBe(false);
    } catch (error) {
      const err = <ErrorCode>error;
      expect(err.code).toStrictEqual(5);
    }
  });
});
