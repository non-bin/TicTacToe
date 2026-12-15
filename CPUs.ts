import Board, { Move, Square } from './TTT';

type CPU = (board: Board) => Move;
type CPUInternal = (board: Board) => Move | null;

const random: CPU = (b) => {
  const moves = b.availableMoves();
  const move = moves[Math.floor(Math.random() * moves.length)];

  if (move === undefined) throw new TypeError('No valid moves');

  return move;
};

const tryToWin: CPUInternal = (b) => {
  const moves = b.availableMoves();

  for (let i = 0; i < moves.length; i++) {
    const move = moves[i];
    if (move === undefined) continue;

    const board = new Board(b);
    board.move(move);
    const win = board.checkWin();

    if (win !== Square._) {
      return move;
    }
  }

  return null;
};

const tryNotToLose: CPUInternal = (b) => {
  return b.applyMatchers([
    [[1, 1, null, null, null, null, null, null, null], 2],
    [[2, 2, null, null, null, null, null, null, null], 2],
    [[1, null, 1, null, null, null, null, null, null], 1],
    [[2, null, 2, null, null, null, null, null, null], 1],
    [[null, 1, null, null, 1, null, null, null, null], 7],
    [[null, 2, null, null, 2, null, null, null, null], 7],
    [[null, 1, null, null, null, null, null, 1, null], 4],
    [[null, 2, null, null, null, null, null, 2, null], 4],
    [[1, null, null, null, 1, null, null, null, null], 8],
    [[2, null, null, null, 2, null, null, null, null], 8],
    [[1, null, null, null, null, null, null, null, 1], 4],
    [[2, null, null, null, null, null, null, null, 2], 4],
  ]);
};

const bestFirstMove: CPUInternal = (b) => {
  const availableMoves = b.availableMoves();

  if (availableMoves.length === 8 && b.checkMove(4)) {
    return 4; // Player 2 should play in the center, or fall back to a corner
  }

  if (availableMoves.length >= 8) {
    const moves: Move[] = [0, 2, 6, 8]; // Player 1 should play in a corner
    const move = moves[Math.floor(Math.random() * moves.length)];
    if (move === undefined) throw new TypeError("Invalid first move (this shouldn't be possible)");
    return move;
  }

  return null;
};

const attack: CPUInternal = (b) => {
  return b.applyMatchers([
    [[1, 2, 0, 0, 0, 0, 0, 0, 0], 3],
    [[1, 0, 2, 0, 0, 0, 0, 0, 0], 3],
    [[1, 2, 0, 1, 0, 0, 2, 0, 0], 4],
    [[1, 0, 0, 0, 0, 2, 0, 0, 0], 4], // TODO: alt play 6
    [[1, 0, 0, 0, 0, 0, 0, 0, 2], 2],
    [[1, 2, 1, 0, 0, 0, 0, 0, 2], 6],
    [[1, 0, 0, 0, 2, 0, 0, 0, 0], 3],
  ]);
};

const defend: CPUInternal = (b) => {
  return b.applyMatchers([
    [[1, 0, 0, 0, 2, 1, 0, 0, 0], 7],
    [[1, 0, 0, 0, 2, 0, 0, 0, 1], 7],
    [[0, 1, 0, 0, 2, 0, 0, 1, 0], 0],
    [[0, 1, 0, 0, 2, 1, 0, 0, 0], 0],
    [[0, 1, 0, 0, 2, 0, 0, 0, 1], 3],
    [[2, 1, 0, 0, 1, 0, 0, 2, 0], 3],
    [[2, 0, 0, 0, 1, 0, 0, 0, 1], 2],
  ]);
};

function applyCPUs(CPUs: CPUInternal[]): CPU {
  return (b) => {
    for (let i = 0; i < CPUs.length; i++) {
      const CPU = CPUs[i];
      if (CPU === undefined) continue;
      const output = CPU(b);
      if (output !== null) return output;
    }
    return random(b);
  };
}

const CPUs: CPU[] = [
  random,
  applyCPUs([tryToWin]),
  applyCPUs([tryToWin, tryNotToLose]),
  applyCPUs([bestFirstMove, tryToWin, tryNotToLose]),
  applyCPUs([bestFirstMove, tryToWin, tryNotToLose, defend]),
  applyCPUs([bestFirstMove, tryToWin, tryNotToLose, defend, attack]),
];

export default CPUs;
export const best = CPUs[5] as CPU;
