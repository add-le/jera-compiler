import { afterAll, describe, expect, test } from '@jest/globals';
import { v4 as uuidv4 } from 'uuid';
import { executeJeraScript, removeResidualFiles } from '../helpers/test.helper';

interface ErrorCode extends Error {
  code: number;
}

describe('exit statement', () => {
  const output_files: string[] = [];

  afterAll(async () => {
    await removeResidualFiles(output_files);
  });

  test.concurrent('int_lit: should return 111', async () => {
    const uuid = uuidv4();
    output_files.push(uuid);
    const source: string = 'exit(111);';

    try {
      await executeJeraScript(source, uuid);
      expect(true).toBe(false);
    } catch (error) {
      const err = <ErrorCode>error;
      expect(err.code).toStrictEqual(111);
    }
  });

  test.concurrent('ident: should return 66', async () => {
    const uuid = uuidv4();
    output_files.push(uuid);
    const source: string = 'let my_var = 66;\nexit(my_var);';

    try {
      await executeJeraScript(source, uuid);
      expect(true).toBe(false);
    } catch (error) {
      const err = <ErrorCode>error;
      expect(err.code).toStrictEqual(66);
    }
  });
});
