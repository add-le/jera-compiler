import { EXIT_FAILURE } from './constants';
import { Token, TokenType } from './token';

export class Lexer {
  private src: string;
  private index: number = 0;

  public constructor(src: string) {
    this.src = src;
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

        while (this.peek() != null && this.peek()?.match(/(\w)|@/)) {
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
        } else if (buffer.join('') === 'print') {
          tokens.push({
            type: TokenType.print,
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
      } else if (this.peek() === ';') {
        tokens.push({
          type: TokenType.semi_colon,
          value: null,
        });
        this.consume();
      } else if (this.peek() === '(') {
        tokens.push({
          type: TokenType.par_open,
          value: null,
        });
        this.consume();
      } else if (this.peek() === ')') {
        tokens.push({
          type: TokenType.par_close,
          value: null,
        });
        this.consume();
      } else if (this.peek() === '+') {
        tokens.push({
          type: TokenType.plus,
          value: null,
        });
        this.consume();
      } else if (this.peek() === '-') {
        tokens.push({
          type: TokenType.minus,
          value: null,
        });
        this.consume();
      } else if (this.peek() === '{') {
        tokens.push({
          type: TokenType.curly_open,
          value: null,
        });
        this.consume();
      } else if (this.peek() === '}') {
        tokens.push({
          type: TokenType.curly_close,
          value: null,
        });
        this.consume();
      } else if (this.peek() === '/') {
        tokens.push({
          type: TokenType.slash,
          value: null,
        });
        this.consume();
      } else if (this.peek() === '*') {
        tokens.push({
          type: TokenType.star,
          value: null,
        });
        this.consume();
      } else if (this.peek() === '=') {
        tokens.push({
          type: TokenType.eq,
          value: null,
        });
        this.consume();
      } else if (this.peek() === '>') {
        tokens.push({
          type: TokenType.greater,
          value: null,
        });
        this.consume();
      } else if (this.peek() === '<') {
        tokens.push({
          type: TokenType.lesser,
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
