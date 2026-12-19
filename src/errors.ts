export type Position = {
  line: number;
  col: number;
};

/**
 * An error in the JeraScript source, with the position (1-based line and
 * column) where it was found.
 */
export class CompileError extends Error {
  public constructor(
    message: string,
    public position: Position,
  ) {
    super(message);
    this.name = 'CompileError';
  }
}
