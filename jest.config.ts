import type { JestConfigWithTsJest } from 'ts-jest';

const jestConfig: JestConfigWithTsJest = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  maxWorkers: '50%',
  maxConcurrency: 1000,
  testTimeout: 80000,
};

export default jestConfig;
