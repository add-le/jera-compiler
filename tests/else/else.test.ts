import { describe, expect, test } from '@jest/globals';
import { v4 as uuidv4 } from 'uuid';
import { executeJeraScript, removeResidualFiles } from '../helpers/test.helper';

interface ErrorCode extends Error {
  code: number;
}

describe('else statement', () => {
  const output_files: string[] = [];

  afterAll(async () => {
    await removeResidualFiles(output_files);
  });

  test.concurrent('should return 111', async () => {
    const uuid = uuidv4();
    output_files.push(uuid);
    const source: string =
      'let res = 60;\nif(0) {res = 99;} else {res = 111;}\nexit(res);';
    try {
      await executeJeraScript(source, uuid);
      expect(true).toBe(false);
    } catch (error) {
      const err = <ErrorCode>error;
      expect(err.code).toStrictEqual(111);
    }
  });

  test.concurrent('should return 99', async () => {
    const uuid = uuidv4();
    output_files.push(uuid);
    const source: string =
      'let res = 60;\nif(1) {res = 99;} else {res = 111;}\nexit(res);';
    try {
      await executeJeraScript(source, uuid);
      expect(true).toBe(false);
    } catch (error) {
      const err = <ErrorCode>error;
      expect(err.code).toStrictEqual(99);
    }
  });
});
