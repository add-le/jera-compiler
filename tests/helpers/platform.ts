/**
 * The generated programs are x86-64 Linux executables: they are only
 * assembled, linked and run on Linux x86-64. Elsewhere the tests still check
 * the generated assembly and skip the "run" tests.
 */
export const CAN_RUN: boolean =
  process.platform === 'linux' && process.arch === 'x64';
