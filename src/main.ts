import { createWriteStream, readFileSync } from 'node:fs';
import yargs from 'yargs';
import { Lexer } from './lexer';
import { NodeProg } from './node';
import { Parser } from './parser';
import { Producer } from './producer';
import { Token } from './token';

let inputStream: string | null = null;
let outputStream: NodeJS.WritableStream | null = null;

try {
  inputStream = readFileSync(process.stdin.fd, 'utf-8');
  outputStream = process.stdout;
} catch (error) {
  const err = <NodeJS.ErrnoException>error;
  // No inputStream in stdin
  if (err.code !== 'EAGAIN') {
    throw error;
  }
}

// No pipe
if (inputStream == null || outputStream == null) {
  const argv = yargs(process.argv.slice(2))
    .options({
      output: {
        alias: 'o',
        type: 'string',
        description: 'Place the output into <file>',
        requiresArg: true,
      },
      file: {
        type: 'string',
        demandOption: true,
        hidden: true,
      },
    })
    .command('$0 [options] <file>', 'Usage: jera [options] <file>')
    .parseSync();

  inputStream = readFileSync(argv.file, 'utf-8');
  if (argv.output != null) {
    outputStream = createWriteStream(argv.output);
  } else {
    // Otherwise use the input file name
    outputStream = createWriteStream(argv.file.replace('.jera', '.s'));
  }
}

const lexer: Lexer = new Lexer(inputStream);
const tokens: Token[] = lexer.lexer();
const parser: Parser = new Parser(tokens);
const root: NodeProg = parser.parser();
const producer: Producer = new Producer(root, outputStream);
producer.producer();
