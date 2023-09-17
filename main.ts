import { readFileSync } from 'node:fs';
import { EXIT_FAILURE } from './constants';
import { Lexer } from './lexer';
import { NodeProg } from './node';
import { Parser } from './parser';
import { Token } from './token';
import { Producer } from './producer';

if (process.argv.length !== 3) {
  console.error('Incorrect usage. Correct usage is:\nteddy <file.ty>');
  process.exit(EXIT_FAILURE);
}

const sourcefile = readFileSync(process.argv[2]);
const lexer: Lexer = new Lexer(sourcefile.toString());
const tokens: Token[] = lexer.lexer();
const parser: Parser = new Parser(tokens);
const root: NodeProg = parser.parser();
const producer: Producer = new Producer(root, process.argv[2]);
producer.producer();
