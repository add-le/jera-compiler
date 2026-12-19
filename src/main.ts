#!/usr/bin/env node
import { readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { compile, CompileError } from './compiler';
import { EXIT_FAILURE } from './constants';

const usage: string = `Usage: jera [options] [file]

Compile a JeraScript program to x86-64 assembly for Linux (GNU as syntax).
Without a file, read the program from standard input and write the assembly
to standard output.

Options:
  -o, --output <file>  Write the assembly to <file> ('-' for standard output).
                       Default: the input name with '.jera' replaced by '.s',
                       or '.s' added when the input has another extension.
  -h, --help           Show this help.
`;

const error_reasons: Record<string, string> = {
  ENOENT: 'no such file or directory',
  EISDIR: 'is a directory',
  EACCES: 'permission denied',
};

function fail(message: string): never {
  process.stderr.write(`jera: ${message}\n`);
  process.exit(EXIT_FAILURE);
}

function reason(error: unknown): string {
  const err = error as NodeJS.ErrnoException;
  return error_reasons[err.code ?? ''] ?? err.message;
}

function default_output(file: string): string {
  return file.endsWith('.jera')
    ? file.slice(0, -'.jera'.length) + '.s'
    : file + '.s';
}

function same_file(a: string, b: string): boolean {
  if (resolve(a) === resolve(b)) {
    return true;
  }
  try {
    return realpathSync(a) === realpathSync(b);
  } catch {
    return false;
  }
}

async function read_stdin(): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) {
    chunks.push(chunk as Buffer);
  }
  return Buffer.concat(chunks).toString('utf-8');
}

async function main(): Promise<void> {
  let args;
  try {
    args = parseArgs({
      allowPositionals: true,
      options: {
        output: { type: 'string', short: 'o' },
        help: { type: 'boolean', short: 'h' },
      },
    });
  } catch (error) {
    fail(`${(error as Error).message}\n\n${usage}`);
  }

  if (args.values.help) {
    process.stdout.write(usage);
    return;
  }
  if (args.positionals.length > 1) {
    fail(`expected one input file, got ${args.positionals.length}\n\n${usage}`);
  }

  const file: string | undefined = args.positionals[0];
  let source: string;
  if (file != null) {
    try {
      source = readFileSync(file, 'utf-8');
    } catch (error) {
      fail(`cannot read '${file}': ${reason(error)}`);
    }
  } else if (process.stdin.isTTY) {
    fail(`no input file\n\n${usage}`);
  } else {
    source = await read_stdin();
  }

  let assembly: string;
  try {
    assembly = compile(source);
  } catch (error) {
    if (error instanceof CompileError) {
      const { line, col } = error.position;
      process.stderr.write(
        `${file ?? '<stdin>'}:${line}:${col}: error: ${error.message}\n`,
      );
      process.exit(EXIT_FAILURE);
    }
    throw error;
  }

  const output: string =
    args.values.output ?? (file == null ? '-' : default_output(file));
  if (output === '-') {
    process.stdout.write(assembly);
    return;
  }
  if (file != null && same_file(file, output)) {
    fail(`the output '${output}' is the input file`);
  }
  try {
    writeFileSync(output, assembly);
  } catch (error) {
    fail(`cannot write '${output}': ${reason(error)}`);
  }
}

void main();
