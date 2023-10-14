import { describe, expect, test } from '@jest/globals';
import { v4 as uuidv4 } from 'uuid';
import { executeJeraScript, removeResidualFiles } from '../helpers/test.helper';

interface ErrorCode extends Error {
  code: number;
}

describe('bin_expr_add', () => {
  const output_files: string[] = [];

  afterAll(async () => {
    await removeResidualFiles(output_files);
  });

  test.concurrent('int_lit: should return 33', async () => {
    const uuid = uuidv4();
    output_files.push(uuid);
    const source: string = 'let my_var = 11 + 22;\nexit(my_var);';
    try {
      await executeJeraScript(source, uuid);
      expect(true).toBe(false);
    } catch (error) {
      const err = <ErrorCode>error;
      expect(err.code).toStrictEqual(33);
    }
  });

  test.concurrent('ident: should return 28', async () => {
    const uuid = uuidv4();
    output_files.push(uuid);
    const source: string = 'let a = 18;\nlet b = 10;\nexit(a + b);';
    try {
      await executeJeraScript(source, uuid);
      expect(true).toBe(false);
    } catch (error) {
      const err = <ErrorCode>error;
      expect(err.code).toStrictEqual(28);
    }
  });

  test.concurrent('int_lit & ident: should return 114', async () => {
    const uuid = uuidv4();
    output_files.push(uuid);
    const source: string = 'let my_var = 14;\nexit(100 + my_var);';
    try {
      await executeJeraScript(source, uuid);
      expect(true).toBe(false);
    } catch (error) {
      const err = <ErrorCode>error;
      expect(err.code).toStrictEqual(114);
    }
  });
});
