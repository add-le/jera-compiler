import { Token } from './token';

export class NodeTermIntLit {
  public constructor(public int_lit: Token) {}
}

export class NodeTermIdent {
  public constructor(
    public ident: Token,
    public post: NodePost | null,
  ) {}
}

export class NodeTermParen {
  public constructor(public expr: NodeExpr) {}
}

export class NodeBinExprMulti {
  public constructor(
    public lhs: NodeExpr,
    public rhs: NodeExpr,
  ) {}
}

export class NodeBinExprDiv {
  public constructor(
    public lhs: NodeExpr,
    public rhs: NodeExpr,
  ) {}
}

export class NodeBinExprSub {
  public constructor(
    public lhs: NodeExpr,
    public rhs: NodeExpr,
  ) {}
}

export class NodeBinExprAdd {
  public constructor(
    public lhs: NodeExpr,
    public rhs: NodeExpr,
  ) {}
}

export class NodeBinExprGreater {
  public constructor(
    public lhs: NodeExpr,
    public rhs: NodeExpr,
  ) {}
}

export class NodeBinExprLesser {
  public constructor(
    public lhs: NodeExpr,
    public rhs: NodeExpr,
  ) {}
}

export class NodeBinExprGreaterEqual {
  public constructor(
    public lhs: NodeExpr,
    public rhs: NodeExpr,
  ) {}
}

export class NodeBinExprLesserEqual {
  public constructor(
    public lhs: NodeExpr,
    public rhs: NodeExpr,
  ) {}
}

export class NodeBinExprEqual {
  public constructor(
    public lhs: NodeExpr,
    public rhs: NodeExpr,
  ) {}
}

export class NodeBinExprNotEqual {
  public constructor(
    public lhs: NodeExpr,
    public rhs: NodeExpr,
  ) {}
}

export class NodeBinExpr {
  public constructor(
    public value:
      | NodeBinExprAdd
      | NodeBinExprMulti
      | NodeBinExprSub
      | NodeBinExprDiv
      | NodeBinExprGreater
      | NodeBinExprLesser
      | NodeBinExprGreaterEqual
      | NodeBinExprLesserEqual
      | NodeBinExprEqual
      | NodeBinExprNotEqual,
  ) {}
}

export class NodeTermPreIncrement {
  public constructor(public ident: Token) {}
}

export class NodeTermPreDecrement {
  public constructor(public ident: Token) {}
}

export class NodeTerm {
  public constructor(
    public value:
      | NodeTermIntLit
      | NodeTermIdent
      | NodeTermParen
      | NodeTermPreIncrement
      | NodeTermPreDecrement,
  ) {}
}

export class NodeExpr {
  public constructor(public value: NodeTerm | NodeBinExpr) {}
}

export class NodeStmtLet {
  public constructor(
    public ident: Token,
    public expr: NodeExpr,
  ) {}
}

export class NodeStmtExit {
  public constructor(public expr: NodeExpr) {}
}

export class NodeStmtConst {
  public constructor(
    public ident: Token,
    public expr: NodeExpr,
  ) {}
}

export class NodeStmtDefine {
  public constructor(
    public ident: Token,
    public define_expr: NodeDefineExpr,
  ) {}
}

export class NodeDefineExprStringLit {
  public constructor(public string_lit: Token) {}
}

export class NodeDefineExprIntLit {
  public constructor(public int_lit: Token) {}
}

export class NodeDefineExpr {
  public constructor(
    public value: NodeDefineExprIntLit | NodeDefineExprStringLit,
  ) {}
}

export class NodeWhile {
  public constructor(
    public expr: NodeExpr,
    public scope: NodeScope,
  ) {}
}

export class NodeStmt {
  public constructor(
    public value:
      | NodeStmtExit
      | NodeStmtPrint
      | NodeStmtPrintLn
      | NodeStmtConst
      | NodeStmtDefine
      | NodeStmtLet
      | NodeStmtAssign
      | NodeExpr,
  ) {}
}

export class NodeBlock {
  public constructor(public value: NodeStmt | NodeScope | NodeControl) {}
}

export class NodeFor {
  public constructor(
    public begin_stmt: NodeStmt | null,
    public expr: NodeExpr,
    public loop_stmt: NodeStmt | null,
    public scope: NodeScope,
  ) {}
}

export class NodeControl {
  public constructor(public value: NodeIf | NodeWhile | NodeFor) {}
}

export class NodeScope {
  public constructor(public blocks: NodeBlock[]) {}
}

export class NodeProg {
  public constructor(public blocks: NodeBlock[]) {}
}

export class NodeIf {
  public constructor(
    public expr: NodeExpr,
    public scope: NodeScope,
    public _else: NodeElse | null,
  ) {}
}

export class NodeElseIf {
  public constructor(public _if: NodeIf) {}
}

export class NodeElseScope {
  public constructor(public scope: NodeScope) {}
}

export class NodeElse {
  public constructor(public value: NodeElseIf | NodeElseScope) {}
}

export class NodeStmtPrint {
  public constructor(public print_args: NodePrintArgs) {}
}

export class NodeStmtPrintLn {
  public constructor(public print_args: NodePrintArgs) {}
}

export class NodeStmtAssign {
  public constructor(public assign: NodeAssign) {}
}

export class NodePrintArgsIdent {
  public constructor(public ident: Token) {}
}

export class NodePrintArgsDefineExpr {
  public constructor(public define_expr: NodeDefineExpr) {}
}

export class NodePrintArgs {
  public constructor(
    public value: NodePrintArgsIdent | NodePrintArgsDefineExpr,
  ) {}
}

export class NodeAssignSimple {
  public constructor(
    public ident: Token,
    public expr: NodeExpr,
  ) {}
}

export class NodeAssignAdd {
  public constructor(
    public ident: Token,
    public expr: NodeExpr,
  ) {}
}

export class NodeAssignSub {
  public constructor(
    public ident: Token,
    public expr: NodeExpr,
  ) {}
}

export class NodeAssignMulti {
  public constructor(
    public ident: Token,
    public expr: NodeExpr,
  ) {}
}

export class NodeAssignDiv {
  public constructor(
    public ident: Token,
    public expr: NodeExpr,
  ) {}
}

export class NodeAssign {
  public constructor(
    public value:
      | NodeAssignSimple
      | NodeAssignAdd
      | NodeAssignSub
      | NodeAssignMulti
      | NodeAssignDiv,
  ) {}
}

export class NodeTermPostIncrement {
  public constructor() {}
}

export class NodeTermPostDecrement {
  public constructor() {}
}

export class NodePost {
  public constructor(
    public value: NodeTermPostIncrement | NodeTermPostDecrement,
  ) {}
}
