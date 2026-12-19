import type { Config } from 'jest';

const config: Config = {
  testEnvironment: 'node',
  testMatch: ['<rootDir>/tests/**/*.test.ts'],
  globalSetup: '<rootDir>/tests/helpers/global-setup.ts',
  // Assembling, linking and running each program can be slow under emulation.
  testTimeout: 30000,
  collectCoverageFrom: ['src/**/*.ts'],
  coverageReporters: ['html', 'text-summary'],
  transform: {
    '^.+\\.ts$': '@swc/jest',
  },
};

export default config;
