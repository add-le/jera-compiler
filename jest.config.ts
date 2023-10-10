import type { JestConfigWithTsJest } from 'ts-jest';

const jestConfig: JestConfigWithTsJest = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  maxWorkers: '50%',
  maxConcurrency: 1000,
  testTimeout: 80000,
  coverageReporters: ['html'],
  collectCoverageFrom: ['*.ts'],
};

export default jestConfig;
