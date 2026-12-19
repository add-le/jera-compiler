import { CompileError, Position } from './errors';
import { Token, TokenType } from './token';

/** Largest value of a 64-bit unsigned integer. */
export const U64_MAX: bigint = 18446744073709551615n;

const two_char_symbols = new Map<string, TokenType>([
  ['==', TokenType.equality],
  ['!=', TokenType.neq],
  ['>=', TokenType.greater_equal],
  ['<=', TokenType.lesser_equal],
]);

const symbols = new Map<string, TokenType>([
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
]);

const keywords = new Map<string, TokenType>([
  ['exit', TokenType.exit],
  ['print', TokenType.print],
  ['println', TokenType.println],
  ['let', TokenType.let],
  ['if', TokenType.if],
  ['else', TokenType.else],
  ['for', TokenType.for],
  ['while', TokenType.while],
  ['const', TokenType.const],
  ['define', TokenType.define],
]);

const escapes = new Map<string, string>([
  ['n', '\n'],
  ['t', '\t'],
  ['r', '\r'],
  ['0', '\0'],
  ['\\', '\\'],
  ['"', '"'],
]);

export class Lexer {
  private src: string;
  private index: number = 0;
  private line: number = 1;
  private col: number = 1;

  public constructor(src: string) {
    this.src = src;
  }

  private peek(ahead: number = 0): string | null {
    const i: number = this.index + ahead;
    return i < this.src.length ? this.src[i] : null;
  }

  private consume(): string {
    const char: string = this.src[this.index++];
    if (char === '\n') {
      this.line++;
      this.col = 1;
    } else {
      this.col++;
    }
    return char;
  }

  /** Current position in the source (1-based line and column). */
  public position(): Position {
    return { line: this.line, col: this.col };
  }

  private token(
    type: TokenType,
    value: string | null,
    position: Position,
  ): Token {
    return { type, value, position };
  }

  private skip_line_comment(): void {
    while (this.peek() != null && this.peek() !== '\n') {
      this.consume();
    }
  }

  private skip_block_comment(start: Position): void {
    this.consume(); // /
    this.consume(); // *
    while (!(this.peek() === '*' && this.peek(1) === '/')) {
      if (this.peek() == null) {
        throw new CompileError('unterminated comment', start);
      }
      this.consume();
    }
    this.consume(); // *
    this.consume(); // /
  }

  private lex_string(start: Position): Token {
    this.consume(); // "
    const chars: string[] = [];
    for (;;) {
      const char: string | null = this.peek();
      if (char == null || char === '\n') {
        throw new CompileError('unterminated string literal', start);
      }
      if (char === '"') {
        this.consume();
        break;
      }
      if (char === '\\') {
        const escape_position: Position = this.position();
        this.consume(); // \
        const escaped: string | null = this.peek();
        if (escaped == null || escaped === '\n') {
          throw new CompileError('unterminated string literal', start);
        }
        const decoded: string | undefined = escapes.get(escaped);
        if (decoded == null) {
          throw new CompileError(
            `unknown escape sequence '\\${escaped}'`,
            escape_position,
          );
        }
        this.consume();
        chars.push(decoded);
        continue;
      }
      chars.push(this.consume());
    }
    return this.token(TokenType.string_lit, chars.join(''), start);
  }

  private lex_int(start: Position): Token {
    const digits: string[] = [];
    while (this.peek() != null && /[0-9]/.test(this.peek() ?? '')) {
      digits.push(this.consume());
    }
    const value: string = digits.join('');
    if (BigInt(value) > U64_MAX) {
      throw new CompileError(
        `integer literal ${value} does not fit in 64 bits (max ${U64_MAX})`,
        start,
      );
    }
    // Drop leading zeros so the assembler never reads the number as octal.
    return this.token(TokenType.int_lit, BigInt(value).toString(), start);
  }

  private lex_word(start: Position): Token {
    const chars: string[] = [];
    while (this.peek() != null && /\w/.test(this.peek() ?? '')) {
      chars.push(this.consume());
    }
    const word: string = chars.join('');
    const keyword: TokenType | undefined = keywords.get(word);
    if (keyword != null) {
      return this.token(keyword, null, start);
    }
    return this.token(TokenType.ident, word, start);
  }

  public lexer(): Token[] {
    const tokens: Token[] = [];

    for (let char = this.peek(); char != null; char = this.peek()) {
      const start: Position = this.position();
      const pair: string = char + (this.peek(1) ?? '');

      if (/\s/.test(char)) {
        this.consume();
      } else if (pair === '//') {
        this.skip_line_comment();
      } else if (pair === '/*') {
        this.skip_block_comment(start);
      } else if (char === '"') {
        tokens.push(this.lex_string(start));
      } else if (/[a-zA-Z_]/.test(char)) {
        tokens.push(this.lex_word(start));
      } else if (/[0-9]/.test(char)) {
        tokens.push(this.lex_int(start));
      } else if (two_char_symbols.has(pair)) {
        this.consume();
        this.consume();
        tokens.push(
          this.token(two_char_symbols.get(pair) as TokenType, null, start),
        );
      } else if (symbols.has(char)) {
        this.consume();
        tokens.push(this.token(symbols.get(char) as TokenType, null, start));
      } else {
        throw new CompileError(`unexpected character '${char}'`, start);
      }
    }

    return tokens;
  }
}
