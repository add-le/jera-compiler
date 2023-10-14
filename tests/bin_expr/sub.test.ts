import { describe, expect, test } from '@jest/globals';
import { v4 as uuidv4 } from 'uuid';
import { executeJeraScript, removeResidualFiles } from '../helpers/test.helper';

interface ErrorCode extends Error {
  code: number;
}

describe('bin_expr_sub', () => {
  const output_files: string[] = [];

  afterAll(async () => {
    await removeResidualFiles(output_files);
  });

  test.concurrent('int_lit: should return 56', async () => {
    const uuid = uuidv4();
    output_files.push(uuid);
    const source: string = 'let my_var = 66 - 10;\nexit(my_var);';
    try {
      await executeJeraScript(source, uuid);
      expect(true).toBe(false);
    } catch (error) {
      const err = <ErrorCode>error;
      expect(err.code).toStrictEqual(56);
    }
  });

  test.concurrent('ident: should return 88', async () => {
    const uuid = uuidv4();
    output_files.push(uuid);
    const source: string = 'let a = 188;\nlet b = 100;\nexit(a - b);';
    try {
      await executeJeraScript(source, uuid);
      expect(true).toBe(false);
    } catch (error) {
      const err = <ErrorCode>error;
      expect(err.code).toStrictEqual(88);
    }
  });

  test.concurrent('int_lit & ident: should return 36', async () => {
    const uuid = uuidv4();
    output_files.push(uuid);
    const source: string = 'let my_var = 64;\nexit(100 - my_var);';
    try {
      await executeJeraScript(source, uuid);
      expect(true).toBe(false);
    } catch (error) {
      const err = <ErrorCode>error;
      expect(err.code).toStrictEqual(36);
    }
  });
});
