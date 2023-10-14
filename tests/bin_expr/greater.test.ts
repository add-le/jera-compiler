import { describe, expect, test } from '@jest/globals';
import { v4 as uuidv4 } from 'uuid';
import { executeJeraScript, removeResidualFiles } from '../helpers/test.helper';

interface ErrorCode extends Error {
  code: number;
}

describe('bin_expr_greater', () => {
  const output_files: string[] = [];

  afterAll(async () => {
    await removeResidualFiles(output_files);
  });

  test.concurrent('int_lit: should return 50', async () => {
    const uuid = uuidv4();
    output_files.push(uuid);
    const source: string = 'if(200 > 100){exit(50);}\nexit(10);';
    try {
      await executeJeraScript(source, uuid);
      expect(true).toBe(false);
    } catch (error) {
      const err = <ErrorCode>error;
      expect(err.code).toStrictEqual(50);
    }
  });

  test.concurrent('ident: should return 88', async () => {
    const uuid = uuidv4();
    output_files.push(uuid);
    const source: string =
      'let var_a = 11;\nlet var_b = 33;\nif(var_a > var_b){exit(22);}\nexit(88);';
    try {
      await executeJeraScript(source, uuid);
      expect(true).toBe(false);
    } catch (error) {
      const err = <ErrorCode>error;
      expect(err.code).toStrictEqual(88);
    }
  });

  test.concurrent('should return 5', async () => {
    const uuid = uuidv4();
    output_files.push(uuid);
    const source: string =
      'let comp = 20 > 20;\nif (comp) {exit(10);}\nexit(5);';
    try {
      await executeJeraScript(source, uuid);
      expect(true).toBe(false);
    } catch (error) {
      const err = <ErrorCode>error;
      expect(err.code).toStrictEqual(5);
    }
  });
});
