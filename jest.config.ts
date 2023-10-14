import type { Config } from 'jest';

const jestConfig: Config = {
  testEnvironment: 'node',
  maxWorkers: '50%',
  maxConcurrency: 1000,
  testTimeout: 80000,
  coverageReporters: ['html'],
  collectCoverageFrom: ['*.ts'],
  transform: {
    '^.+\\.tsx?$': '@swc/jest',
  },
};

export default jestConfig;
