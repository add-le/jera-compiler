import { Lexer } from './lexer';
import { Parser } from './parser';
import { Producer } from './producer';

export { CompileError } from './errors';
export type { Position } from './errors';

/**
 * Compile a JeraScript program to x86-64 assembly for GNU as (AT&T syntax).
 * @param {string} source JeraScript source code.
 * @returns {string} The assembly program.
 * @throws {CompileError} When the source is not a valid program.
 */
export function compile(source: string): string {
  const lexer: Lexer = new Lexer(source);
  const tokens = lexer.lexer();
  const parser: Parser = new Parser(tokens, lexer.position());
  return new Producer(parser.parser()).producer();
}
