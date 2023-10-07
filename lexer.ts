/* eslint-disable indent */
import { EXIT_FAILURE } from './constants';
import { Token, TokenType } from './token';

export class Lexer {
  private src: string;
  private index: number = 0;

  private symbol_to_token = new Map<string, TokenType>([
    [';', TokenType.semi_colon],
    ['(', TokenType.par_open],
    [')', TokenType.par_close],
    ['+', TokenType.plus],
    ['-', TokenType.minus],
    ['*', TokenType.star],
    ['/', TokenType.slash],
    ['=', TokenType.eq],
    ['{', TokenType.curly_open],
    ['}', TokenType.curly_close],
    ['<', TokenType.lesser],
    ['>', TokenType.greater],
    ['\n', TokenType.newline],
  ]);

  public constructor(src: string) {
    // Remove comment lines which start with '//'
    // And remove multilines comment with pattern /* ... */
    this.src = src.replaceAll(/\/\/.*/gm, '').replaceAll(/\/\*.*?\*\//gsu, '');
  }

  private consume(): string {
    return this.src[this.index++];
  }

  private peek(ahead: number = 0): string | null {
    if (this.src.length < this.index + ahead) {
      return null;
    } else {
      return this.src[this.index + ahead];
    }
  }

  public lexer(): Token[] {
    const tokens: Token[] = [];
    let buffer: string[] = [];

    while (this.peek() != null) {
      if (this.peek()?.match(/[a-zA-Z_]/)) {
        buffer.push(this.consume());

        while (this.peek() != null && this.peek()?.match(/(\w)/)) {
          buffer.push(this.consume());
        }

        if (buffer.join('') === 'exit') {
          tokens.push({
            type: TokenType.exit,
            value: null,
          });
          buffer = [];
        } else if (buffer.join('') === 'let') {
          tokens.push({
            type: TokenType.let,
            value: null,
          });
          buffer = [];
        } else if (buffer.join('') === 'if') {
          tokens.push({
            type: TokenType.if,
            value: null,
          });
          buffer = [];
        } else if (buffer.join('') === 'println') {
          tokens.push({
            type: TokenType.println,
            value: null,
          });
          buffer = [];
        } else if (buffer.join('') === 'print') {
          tokens.push({
            type: TokenType.print,
            value: null,
          });
          buffer = [];
        } else if (buffer.join('') === 'else') {
          tokens.push({
            type: TokenType.else,
            value: null,
          });
          buffer = [];
        } else if (buffer.join('') === 'const') {
          tokens.push({
            type: TokenType.const,
            value: null,
          });
          buffer = [];
        } else if (buffer.join('') === 'while') {
          tokens.push({
            type: TokenType.while,
            value: null,
          });
          buffer = [];
        } else if (buffer.join('') === 'for') {
          tokens.push({
            type: TokenType.for,
            value: null,
          });
          buffer = [];
        } else if (buffer.join('') === 'define') {
          tokens.push({
            type: TokenType.define,
            value: null,
          });
          buffer = [];
        } else {
          tokens.push({
            type: TokenType.ident,
            value: buffer.join(''),
          });
          buffer = [];
        }
      } else if (this.peek()?.match(/\s/)) {
        this.consume();
      } else if (this.peek() != null && this.peek() === '"') {
        this.consume(); // "
        tokens.push({
          type: TokenType.quotation_mark,
          value: null,
        });
        while (this.peek() != null && this.peek() !== '"') {
          buffer.push(this.consume());
        }
        tokens.push({
          type: TokenType.string_lit,
          value: buffer.join(''),
        });
        this.consume(); // "
        tokens.push({
          type: TokenType.quotation_mark,
          value: null,
        });

        buffer = [];
      } else if (
        this.peek() != null &&
        this.peek() === '=' &&
        this.peek(1) != null &&
        this.peek(1) === '='
      ) {
        tokens.push({
          type: TokenType.equality,
          value: null,
        });
        this.consume(); // =
        this.consume(); // =
      } else if (
        this.peek() != null &&
        this.peek() === '!' &&
        this.peek(1) != null &&
        this.peek(1) === '='
      ) {
        tokens.push({
          type: TokenType.neq,
          value: null,
        });
        this.consume(); // !
        this.consume(); // =
      } else if (
        this.peek() != null &&
        this.peek() === '>' &&
        this.peek(1) != null &&
        this.peek(1) === '='
      ) {
        tokens.push({
          type: TokenType.greater_equal,
          value: null,
        });
        this.consume(); // >
        this.consume(); // =
      } else if (
        this.peek() != null &&
        this.peek() === '<' &&
        this.peek(1) != null &&
        this.peek(1) === '='
      ) {
        tokens.push({
          type: TokenType.lesser_equal,
          value: null,
        });
        this.consume(); // <
        this.consume(); // =
      } else if (this.symbol_to_token.has(this.peek() ?? '')) {
        tokens.push({
          type: <TokenType>this.symbol_to_token.get(this.peek() ?? ''),
          value: null,
        });
        this.consume();
      } else if (this.peek()?.match(/[0-9]/)) {
        buffer.push(this.consume());

        while (this.peek() != null && this.peek()?.match(/[0-9]/)) {
          buffer.push(this.consume());
        }

        tokens.push({
          type: TokenType.int_lit,
          value: buffer.join(''),
        });

        buffer = [];
      } else {
        console.error('Unrecognized token ', this.peek());
        process.exit(EXIT_FAILURE);
      }
    }

    return tokens;
  }
}
