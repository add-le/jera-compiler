import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { expect, test } from '@jest/globals';
import { compile, CompileError } from '../../src/compiler';
import { CAN_RUN } from './platform';

export { CAN_RUN };

/** Root folder of the repository. */
export const ROOT: string = resolve(__dirname, '../..');

const LIB: string = join(ROOT, 'libs', 'jera.io.s');

export type RunResult = {
  stdout: Buffer;
  code: number | null;
  signal: NodeJS.Signals | null;
};

/** Run a build tool and throw its error output when it fails. */
function tool(command: string, args: string[]): void {
  const result = spawnSync(command, args, { encoding: 'utf8' });
  if (result.error != null) {
    const code = (result.error as NodeJS.ErrnoException).code;
    throw code === 'ENOENT'
      ? new Error(`'${command}' not found: install GNU binutils (as, ld)`)
      : result.error;
  }
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(' ')} failed:\n${result.stderr}`);
  }
}

/**
 * Assemble and link a generated program with the standard library, run it
 * and return its standard output (raw bytes) and exit code.
 */
export function run(assembly: string): RunResult {
  const dir: string = mkdtempSync(join(tmpdir(), 'jera-test-'));
  try {
    const source: string = join(dir, 'program.s');
    writeFileSync(source, assembly);
    tool('as', [source, '-o', join(dir, 'program.o')]);
    tool('as', [LIB, '-o', join(dir, 'jera.io.o')]);
    tool('ld', [
      join(dir, 'program.o'),
      join(dir, 'jera.io.o'),
      '-o',
      join(dir, 'program'),
    ]);
    const result = spawnSync(join(dir, 'program'), [], { timeout: 10000 });
    if (result.error != null) {
      throw result.error;
    }
    return {
      stdout: result.stdout,
      code: result.status,
      signal: result.signal,
    };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

export type Expected = {
  /** Exact standard output, compared byte for byte (UTF-8). */
  stdout?: string;
  /** Exit code, 0 by default. */
  code?: number;
  /** Parts the generated assembly must contain. */
  asm?: string[];
};

/**
 * Two tests for one program: its generated assembly (on every platform) and
 * its run (Linux x86-64 only, skipped elsewhere).
 */
export function program(
  name: string,
  source: string,
  expected: Expected,
): void {
  test(`${name} (assembly)`, () => {
    const assembly: string = compile(source);
    for (const part of expected.asm ?? []) {
      expect(assembly).toContain(part);
    }
  });

  (CAN_RUN ? test : test.skip)(`${name} (run)`, () => {
    const result: RunResult = run(compile(source));
    expect(result.signal).toBeNull();
    expect(result.stdout).toEqual(Buffer.from(expected.stdout ?? '', 'utf8'));
    expect(result.code).toBe(expected.code ?? 0);
  });
}

/** The compile error of a source that must not compile. */
export function compile_error(source: string): CompileError {
  try {
    compile(source);
  } catch (error) {
    if (error instanceof CompileError) {
      return error;
    }
    throw error;
  }
  throw new Error('the source compiled, a compile error was expected');
}

/** A test that the source fails to compile with this message, at line:col. */
export function rejects(
  name: string,
  source: string,
  message: string,
  [line, col]: [number, number],
): void {
  test(name, () => {
    const error: CompileError = compile_error(source);
    expect(error.message).toBe(message);
    expect(error.position).toEqual({ line, col });
  });
}
