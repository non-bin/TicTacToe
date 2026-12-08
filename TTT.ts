import CPUs from './CPUs';

export enum Difficulty {
  RANDOM = 0,
  TRY_TO_WIN = 1,
  TRY_NOT_TO_LOSE = 2,
  BEST_FIRST_MOVE = 3,
  DEFEND = 4,
  ATTACK = 5,
}

export type ServerMessage =
  | {
      message: 'yourMove';
      deadline: number;
      totalGames: number;
      difficulty: Difficulty;
      wins: number;
      losses: number;
      draws: number;
      board: RawBoard;
    }
  | { message: 'failure' }
  | { message: 'error'; error: string }
  | { message: 'success'; flag: string };

export function isServerMessage(m: unknown): m is ServerMessage {
  return (
    m != null
    && typeof m === 'object'
    && 'message' in m
    && (m.message === 'failure'
      || (m.message === 'error' && 'error' in m && typeof m.error === 'string')
      || (m.message === 'success' && 'flag' in m && typeof m.flag === 'string')
      || (m.message === 'yourMove'
        && 'deadline' in m
        && typeof m.deadline === 'number'
        && Number.isInteger(m.deadline)
        && 'totalGames' in m
        && typeof m.totalGames === 'number'
        && Number.isInteger(m.totalGames)
        && 'difficulty' in m
        && typeof m.difficulty === 'number'
        && Number.isInteger(m.difficulty)
        && m.difficulty >= Difficulty.RANDOM
        && m.difficulty <= Difficulty.ATTACK
        && 'wins' in m
        && typeof m.wins === 'number'
        && Number.isInteger(m.wins)
        && 'losses' in m
        && typeof m.losses === 'number'
        && Number.isInteger(m.losses)
        && 'draws' in m
        && typeof m.draws === 'number'
        && Number.isInteger(m.draws)
        && 'board' in m
        && Array.isArray(m.board)
        && m.board.length === 9))
  );
}

export type ClientMessage =
  | {
      message: 'restart';
    }
  | { message: 'move'; move: Move };

export function isClientMessage(m: unknown): m is ClientMessage {
  return (
    m != null
    && typeof m === 'object'
    && 'message' in m
    && (m.message === 'restart'
      || (m.message === 'move'
        && 'move' in m
        && typeof m.move === 'number'
        && Number.isInteger(m.move)
        && m.move >= Move.TL
        && m.move <= Move.BR))
  );
}

export type GameState = {
  deadline: Date;
  totalGames: number;
  difficulty: number;
  wins: number;
  losses: number;
  draws: number;
  board: Board | null;
};

export enum Move {
  TL = 0,
  TM = 1,
  TR = 2,
  ML = 3,
  MM = 4,
  MR = 5,
  BL = 6,
  BM = 7,
  BR = 8,
}

export enum Square {
  _ = 0, // None
  X = 1,
  O = 2,
}

type Tuple9<T> = [T, T, T, T, T, T, T, T, T];
export type RawBoard = Tuple9<Square>;
export type Matcher = Tuple9<Square | null>;

export default class Board {
  board: RawBoard = [0, 0, 0, 0, 0, 0, 0, 0, 0];

  constructor(init?: Board | RawBoard) {
    if (init instanceof Board) {
      this.board = [...init.board];
    } else if (init) {
      this.board = [...init];
    }
  }

  /**
   * Determine which player is next, assuming X plays first
   * No check is made for valid squares to play into
   */
  nextPlayer(): Square.X | Square.O {
    let X = 0;
    let O = 0;
    for (let i = 0; i < this.board.length; ++i) {
      if (this.board[i] === Square.X) X++;
      else if (this.board[i] === Square.O) O++;
    }

    if (X > O) return Square.O;
    return Square.X;
  }

  /**
   * Determine if and who has won
   * This will return the first win found, so if the game is continued past a win it will not catch multiple winners
   */
  checkWin(): Square {
    const b = this.board;
    if (
      b[4] !== Square._
      && ((b[4] === b[0] && b[4] === b[8]) // \
        || (b[4] === b[1] && b[4] === b[7]) // |
        || (b[4] === b[2] && b[4] === b[6]) // /
        || (b[4] === b[3] && b[4] === b[5])) // -
    )
      return b[4];

    if (
      b[0] !== Square._
      && ((b[0] === b[1] && b[0] === b[2]) // -
        || (b[0] === b[3] && b[0] === b[6])) // |
    )
      return b[0];
    if (
      b[8] !== Square._
      && ((b[8] === b[6] && b[8] === b[7]) // -
        || (b[8] === b[2] && b[8] === b[5])) // |
    )
      return b[8];

    return Square._;
  }

  availableMoves(): Move[] {
    const output: Move[] = [];
    for (let i = 0; i < 9; i++) {
      if (this.board[i] === Square._) output.push(i as Move);
    }
    return output;
  }

  checkMove(move: Move): boolean {
    return this.availableMoves().includes(move);
  }

  /**
   * @throws {Error} In the case of an invalid move
   */
  move(move: Move): this {
    if (!this.checkMove(move)) throw new Error('Invalid move');

    this.board[move] = this.nextPlayer();
    return this;
  }

  // CPUs

  cpuMove(difficulty: number = 0): this {
    const CPU = CPUs[difficulty];
    if (!CPU) throw new Error('Invalid difficulty');
    this.move(CPU(this));
    return this;
  }

  // Helpers
  static rotate(b: RawBoard): RawBoard {
    return [b[6], b[3], b[0], b[7], b[4], b[1], b[8], b[5], b[2]];
  }
  static mirror(b: RawBoard): RawBoard {
    return [b[2], b[1], b[0], b[5], b[4], b[3], b[8], b[7], b[6]];
  }
  symmetries() {
    const output = [];

    let b = this.board;
    output.push(b);

    b = Board.rotate(b);
    output.push(b);
    b = Board.rotate(b);
    output.push(b);
    b = Board.rotate(b);
    output.push(b);

    b = Board.mirror(this.board);
    output.push(b);

    b = Board.rotate(b);
    output.push(b);
    b = Board.rotate(b);
    output.push(b);
    b = Board.rotate(b);
    output.push(b);

    return output;
  }

  static moveSymmetry(move: Move, symetryIndex: number): Move {
    const output = [
      [0, 1, 2, 3, 4, 5, 6, 7, 8],
      [6, 3, 0, 7, 4, 1, 8, 5, 2],
      [8, 7, 6, 5, 4, 3, 2, 1, 0],
      [2, 5, 8, 1, 4, 7, 0, 3, 6],
      [2, 1, 0, 5, 4, 3, 8, 7, 6],
      [8, 5, 2, 7, 4, 1, 6, 3, 0],
      [6, 7, 8, 3, 4, 5, 0, 1, 2],
      [0, 3, 6, 1, 4, 7, 2, 5, 8],
    ][symetryIndex]?.[move];
    if (output === undefined) throw new TypeError('Invalid symetry index');
    return output;
  }

  match(matcher: Matcher, move: Move): Move | null {
    const symmetries = this.symmetries();

    for (let i = 0; i < symmetries.length; i++) {
      const candidateBoard = symmetries[i];
      if (candidateBoard === undefined) continue;
      if (fuzzyArraysEqual(candidateBoard, matcher)) {
        const candidateMove = Board.moveSymmetry(move, i);
        if (this.availableMoves().includes(candidateMove)) {
          return candidateMove;
        }
      }
    }

    return null;
  }

  applyMatchers(matchers: [Matcher, Move][]): Move | null {
    for (let i = 0; i < matchers.length; i++) {
      const matcher = matchers[i];
      if (matcher === undefined) continue;
      const output = this.match(matcher[0], matcher[1]);
      if (output !== null) return output;
    }
    return null;
  }

  toString() {
    const f = (s: Square): string => {
      switch (s) {
        case 1:
          return 'X';
        case 2:
          return 'O';
        default:
          return ' ';
      }
    };
    const b = this.board;
    return ` ${f(b[0])} | ${f(b[1])} | ${f(b[2])}
---+---+---
 ${f(b[3])} | ${f(b[4])} | ${f(b[5])}
---+---+---
 ${f(b[6])} | ${f(b[7])} | ${f(b[8])}
`;
  }
}

export function fuzzyArraysEqual<T>(a: readonly T[], b: readonly T[]): boolean {
  if (a === b) return true;
  if (a.length !== b.length) return false;
  return a.every((value, i) => value === b[i] || b[i] === null || value === null);
}
