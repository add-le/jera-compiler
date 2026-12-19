import { spawnSync, SpawnSyncReturns } from 'node:child_process';
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  test,
} from '@jest/globals';
import { compile } from '../../src/compiler';
import { ROOT } from '../helpers/test.helper';

const MAIN: string = join(ROOT, 'build', 'main.js');
const SOURCE: string = 'let a = 2;\nexit(a + 1);\n';

let dir: string;

/** Run the built compiler in the temporary folder, with stdin as given. */
function jera(args: string[], input: string = ''): SpawnSyncReturns<string> {
  return spawnSync(process.execPath, [MAIN, ...args], {
    cwd: dir,
    input,
    encoding: 'utf8',
  });
}

describe('jera command line', () => {
  beforeAll(() => {
    if (!existsSync(MAIN)) {
      throw new Error(
        'build/main.js is missing: run `npm run build` first (`npm test` does it)',
      );
    }
  });

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'jera-cli-'));
  });

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  test('the jera script runs from any folder', () => {
    writeFileSync(join(dir, 'prog.jera'), SOURCE);
    const result = spawnSync('sh', [join(ROOT, 'jera'), 'prog.jera'], {
      cwd: dir,
      encoding: 'utf8',
    });
    expect(result.stderr).toBe('');
    expect(result.status).toBe(0);
    expect(readFileSync(join(dir, 'prog.s'), 'utf8')).toBe(compile(SOURCE));
  });

  test('a .jera file gives a .s file next to it', () => {
    writeFileSync(join(dir, 'prog.jera'), SOURCE);
    expect(jera(['prog.jera']).status).toBe(0);
    expect(readFileSync(join(dir, 'prog.s'), 'utf8')).toBe(compile(SOURCE));
  });

  test('another extension gets .s added, the input is not overwritten', () => {
    writeFileSync(join(dir, 'prog.txt'), SOURCE);
    expect(jera(['prog.txt']).status).toBe(0);
    expect(readFileSync(join(dir, 'prog.txt'), 'utf8')).toBe(SOURCE);
    expect(readFileSync(join(dir, 'prog.txt.s'), 'utf8')).toBe(compile(SOURCE));
  });

  test('a file without extension gets .s added', () => {
    writeFileSync(join(dir, 'prog'), SOURCE);
    expect(jera(['prog']).status).toBe(0);
    expect(readFileSync(join(dir, 'prog'), 'utf8')).toBe(SOURCE);
    expect(readFileSync(join(dir, 'prog.s'), 'utf8')).toBe(compile(SOURCE));
  });

  test('-o onto the input file is refused', () => {
    writeFileSync(join(dir, 'prog.jera'), SOURCE);
    const result = jera(['./prog.jera', '-o', 'prog.jera']);
    expect(result.status).toBe(1);
    expect(result.stderr).toBe(
      "jera: the output 'prog.jera' is the input file\n",
    );
    expect(readFileSync(join(dir, 'prog.jera'), 'utf8')).toBe(SOURCE);
  });

  test('-o writes to the given file, -o - to stdout', () => {
    writeFileSync(join(dir, 'prog.jera'), SOURCE);
    expect(jera(['prog.jera', '-o', 'out.s']).status).toBe(0);
    expect(readFileSync(join(dir, 'out.s'), 'utf8')).toBe(compile(SOURCE));
    const result = jera(['prog.jera', '-o', '-']);
    expect(result.status).toBe(0);
    expect(result.stdout).toBe(compile(SOURCE));
  });

  test('the file argument wins over a non-interactive stdin', () => {
    writeFileSync(join(dir, 'prog.jera'), SOURCE);
    const result = jera(['prog.jera'], 'exit(9);');
    expect(result.status).toBe(0);
    expect(result.stdout).toBe('');
    expect(readFileSync(join(dir, 'prog.s'), 'utf8')).toBe(compile(SOURCE));
  });

  test('without a file, it reads stdin and writes stdout', () => {
    const result = jera([], SOURCE);
    expect(result.status).toBe(0);
    expect(result.stdout).toBe(compile(SOURCE));
  });

  test('a missing input file gives a short message and exit code 1', () => {
    const result = jera(['missing.jera']);
    expect(result.status).toBe(1);
    expect(result.stderr).toBe(
      "jera: cannot read 'missing.jera': no such file or directory\n",
    );
  });

  test('a compile error gives file:line:col, exit code 1 and no output file', () => {
    writeFileSync(join(dir, 'prog.jera'), 'let a = 1;\nexit(b);\n');
    const result = jera(['prog.jera']);
    expect(result.status).toBe(1);
    expect(result.stderr).toBe(
      "prog.jera:2:6: error: undeclared identifier 'b'\n",
    );
    expect(existsSync(join(dir, 'prog.s'))).toBe(false);
  });

  test('a compile error from stdin is reported as <stdin>', () => {
    const result = jera([], 'exit(1)');
    expect(result.status).toBe(1);
    expect(result.stderr).toBe("<stdin>:1:8: error: expected ';'\n");
  });

  test('--help prints the usage', () => {
    const result = jera(['--help']);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('Usage: jera [options] [file]');
  });
});
