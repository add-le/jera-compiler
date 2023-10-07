import { readFileSync } from 'node:fs';
import { EXIT_FAILURE } from './constants';
import { Lexer } from './lexer';
import { NodeProg } from './node';
import { Parser } from './parser';
import { Producer } from './producer';
import { Token } from './token';

let inputStream: string | null = null;
let outputFile: string = 'jera.s';
try {
  inputStream = readFileSync(process.stdin.fd, 'utf-8');
} catch (error) {
  const err = <NodeJS.ErrnoException>error;
  // No inputStream in stdin
  if (err.code !== 'EAGAIN') {
    throw error;
  }
}

// No pipe
if (inputStream == null) {
  if (process.argv.length !== 3) {
    console.error('Usage: jera <file.jera>');
    process.exit(EXIT_FAILURE);
  }
  inputStream = readFileSync(process.argv[2], 'utf-8');
  outputFile = process.argv[2].replace('.jera', '.s');
}

const lexer: Lexer = new Lexer(inputStream);
const tokens: Token[] = lexer.lexer();
const parser: Parser = new Parser(tokens);
const root: NodeProg = parser.parser();
const producer: Producer = new Producer(root, outputFile);
producer.producer();
