import { describe, expect, test } from '@jest/globals';
import { v4 as uuidv4 } from 'uuid';
import { executeJeraScript, removeResidualFiles } from '../helpers/test.helper';

interface ErrorCode extends Error {
  code: number;
}

describe('if statement', () => {
  const output_files: string[] = [];

  afterAll(async () => {
    await removeResidualFiles(output_files);
  });

  test.concurrent('should return 111', async () => {
    const uuid = uuidv4();
    output_files.push(uuid);
    const source: string = 'if(1) {exit(111);} exit(99);';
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
    const source: string = 'if(0) {exit(111);} exit(99);';
    try {
      await executeJeraScript(source, uuid);
      expect(true).toBe(false);
    } catch (error) {
      const err = <ErrorCode>error;
      expect(err.code).toStrictEqual(99);
    }
  });
});
