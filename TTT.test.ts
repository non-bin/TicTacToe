import { expect, test } from 'bun:test';
import Board, { Square, type RawBoard, Move, fuzzyArraysEqual } from './TTT';

const _ = Square._;
const X = Square.X;
const O = Square.O;

const TL = Move.TL;
const TM = Move.TM;
const TR = Move.TR;
const ML = Move.ML;
const MM = Move.MM;
const MR = Move.MR;
const BL = Move.BL;
const BM = Move.BM;
const BR = Move.BR;

test('Next Player', () => {
  function expectNextPlayer(b: Board, state: RawBoard) {
    b.board = state;
    return expect(b.nextPlayer());
  }

  const b = new Board();

  expectNextPlayer(b, [_, _, _, _, _, _, _, _, _]).toBe(X);
  expectNextPlayer(b, [X, X, X, X, X, X, X, X, X]).toBe(O);
  expectNextPlayer(b, [O, O, O, O, O, O, O, O, O]).toBe(X);

  expectNextPlayer(b, [O, O, O, _, _, _, _, _, _]).toBe(X);
  expectNextPlayer(b, [_, _, _, O, O, O, _, _, _]).toBe(X);
  expectNextPlayer(b, [_, _, _, _, _, _, O, O, O]).toBe(X);
  expectNextPlayer(b, [O, _, _, O, _, _, O, _, _]).toBe(X);
  expectNextPlayer(b, [_, O, _, _, O, _, _, O, _]).toBe(X);
  expectNextPlayer(b, [_, _, O, _, _, O, _, _, O]).toBe(X);
  expectNextPlayer(b, [O, _, _, _, O, _, _, _, O]).toBe(X);
  expectNextPlayer(b, [_, _, O, _, O, _, O, _, _]).toBe(X);

  expectNextPlayer(b, [X, X, X, _, _, _, _, _, _]).toBe(O);
  expectNextPlayer(b, [_, _, _, X, X, X, _, _, _]).toBe(O);
  expectNextPlayer(b, [_, _, _, _, _, _, X, X, X]).toBe(O);
  expectNextPlayer(b, [X, _, _, X, _, _, X, _, _]).toBe(O);
  expectNextPlayer(b, [_, X, _, _, X, _, _, X, _]).toBe(O);
  expectNextPlayer(b, [_, _, X, _, _, X, _, _, X]).toBe(O);
  expectNextPlayer(b, [X, _, _, _, X, _, _, _, X]).toBe(O);
  expectNextPlayer(b, [_, _, X, _, X, _, X, _, _]).toBe(O);

  expectNextPlayer(b, [X, X, X, _, O, O, O, _, X]).toBe(O);
  expectNextPlayer(b, [X, _, O, O, X, _, X, O, X]).toBe(O);
  expectNextPlayer(b, [O, X, O, O, X, X, X, O, X]).toBe(O);
  expectNextPlayer(b, [X, X, O, O, O, X, X, O, X]).toBe(O);
});

test('Check Win', () => {
  function expectWinner(b: Board, state: RawBoard) {
    b.board = state;
    return expect(b.checkWin());
  }

  const b = new Board();

  expectWinner(b, [_, _, _, _, _, _, _, _, _]).toBe(_);
  expectWinner(b, [X, X, X, X, X, X, X, X, X]).toBe(X);
  expectWinner(b, [O, O, O, O, O, O, O, O, O]).toBe(O);

  expectWinner(b, [O, O, O, _, _, _, _, _, _]).toBe(O);
  expectWinner(b, [_, _, _, O, O, O, _, _, _]).toBe(O);
  expectWinner(b, [_, _, _, _, _, _, O, O, O]).toBe(O);
  expectWinner(b, [O, _, _, O, _, _, O, _, _]).toBe(O);
  expectWinner(b, [_, O, _, _, O, _, _, O, _]).toBe(O);
  expectWinner(b, [_, _, O, _, _, O, _, _, O]).toBe(O);
  expectWinner(b, [O, _, _, _, O, _, _, _, O]).toBe(O);
  expectWinner(b, [_, _, O, _, O, _, O, _, _]).toBe(O);

  expectWinner(b, [X, X, X, _, _, _, _, _, _]).toBe(X);
  expectWinner(b, [_, _, _, X, X, X, _, _, _]).toBe(X);
  expectWinner(b, [_, _, _, _, _, _, X, X, X]).toBe(X);
  expectWinner(b, [X, _, _, X, _, _, X, _, _]).toBe(X);
  expectWinner(b, [_, X, _, _, X, _, _, X, _]).toBe(X);
  expectWinner(b, [_, _, X, _, _, X, _, _, X]).toBe(X);
  expectWinner(b, [X, _, _, _, X, _, _, _, X]).toBe(X);
  expectWinner(b, [_, _, X, _, X, _, X, _, _]).toBe(X);

  expectWinner(b, [X, X, X, _, O, O, O, _, X]).toBe(X);
  expectWinner(b, [X, _, O, O, X, _, X, O, X]).toBe(X);
  expectWinner(b, [O, X, O, O, X, X, X, O, X]).toBe(_);
  expectWinner(b, [X, X, O, O, O, X, X, O, X]).toBe(_);
});

test('Available Moves', () => {
  function expectAvailableMoves(b: Board, state: RawBoard) {
    b.board = state;
    return expect(b.availableMoves());
  }

  const b = new Board();

  expectAvailableMoves(b, [_, _, _, _, _, _, _, _, _]).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
  expectAvailableMoves(b, [X, X, X, X, X, X, X, X, X]).toEqual([]);
  expectAvailableMoves(b, [O, O, O, O, O, O, O, O, O]).toEqual([]);

  expectAvailableMoves(b, [O, O, O, _, _, _, _, _, _]).toEqual([3, 4, 5, 6, 7, 8]);
  expectAvailableMoves(b, [_, _, _, O, O, O, _, _, _]).toEqual([0, 1, 2, 6, 7, 8]);
  expectAvailableMoves(b, [_, _, _, _, _, _, O, O, O]).toEqual([0, 1, 2, 3, 4, 5]);
  expectAvailableMoves(b, [O, _, _, O, _, _, O, _, _]).toEqual([1, 2, 4, 5, 7, 8]);
  expectAvailableMoves(b, [_, X, _, _, X, _, _, X, _]).toEqual([0, 2, 3, 5, 6, 8]);
  expectAvailableMoves(b, [_, _, X, _, _, X, _, _, O]).toEqual([0, 1, 3, 4, 6, 7]);
  expectAvailableMoves(b, [X, _, _, _, X, _, _, _, O]).toEqual([1, 2, 3, 5, 6, 7]);
  expectAvailableMoves(b, [_, _, X, _, X, _, X, _, _]).toEqual([0, 1, 3, 5, 7, 8]);

  expectAvailableMoves(b, [X, X, X, _, O, O, O, _, X]).toEqual([ML, BM]);
  expectAvailableMoves(b, [X, _, O, O, X, _, X, O, X]).toEqual([1, 5]);
  expectAvailableMoves(b, [O, X, O, O, X, X, X, O, X]).toEqual([]);
  expectAvailableMoves(b, [X, X, O, O, O, X, X, O, X]).toEqual([]);
});

test('Check Move', () => {
  function expectCheckMove(b: Board, state: RawBoard, move: Move) {
    b.board = state;
    return expect(b.checkMove(move));
  }

  const b = new Board();

  expectCheckMove(b, [_, _, _, _, _, _, _, _, _], 4).toBe(true);
  expectCheckMove(b, [_, _, _, _, _, _, _, _, _], 9).toBe(false);
  expectCheckMove(b, [_, _, _, _, _, _, _, _, _], 999).toBe(false);
  expectCheckMove(b, [_, _, _, _, _, _, _, _, _], -1).toBe(false);
  expectCheckMove(b, [X, X, X, X, X, X, X, X, X], 0).toBe(false);
  expectCheckMove(b, [O, O, O, O, O, O, O, O, O], 1).toBe(false);

  expectCheckMove(b, [O, O, O, _, _, _, _, _, _], TR).toBe(false);
  expectCheckMove(b, [_, _, _, O, O, O, _, _, _], 3).toBe(false);
  expectCheckMove(b, [_, _, _, _, _, _, O, O, O], 4).toBe(true);
  expectCheckMove(b, [O, _, _, O, _, _, O, _, _], 5).toBe(true);
  expectCheckMove(b, [_, X, _, _, X, _, _, X, _], 6).toBe(true);
  expectCheckMove(b, [_, _, X, _, _, X, _, _, O], 7).toBe(true);
  expectCheckMove(b, [X, _, _, _, X, _, _, _, O], 8).toBe(false);
  expectCheckMove(b, [_, _, X, _, X, _, X, _, _], TL).toBe(true);

  expectCheckMove(b, [X, X, X, _, O, O, O, _, X], 2).toBe(false);
  expectCheckMove(b, [X, X, X, _, O, O, O, _, X], 3).toBe(true);
  expectCheckMove(b, [X, _, O, O, X, _, X, O, X], MM).toBe(false);
  expectCheckMove(b, [X, _, O, O, X, _, X, O, X], 5).toBe(true);
  expectCheckMove(b, [O, X, O, O, X, X, X, O, X], 6).toBe(false);
  expectCheckMove(b, [X, X, O, O, O, X, X, O, X], 7).toBe(false);
});

test('Move', () => {
  function expectMove(b: Board, state: RawBoard, move: Move) {
    b.board = state;
    return expect(b.move(move).board);
  }

  function expectInvalidMove(b: Board, state: RawBoard, move: Move) {
    b.board = state;
    expect(() => {
      b.move(move);
    }).toThrow('Invalid move');
  }

  const b = new Board();

  expectInvalidMove(b, [_, _, _, _, _, _, _, _, _], 9);
  expectInvalidMove(b, [_, _, _, _, _, _, _, _, _], 999);
  expectInvalidMove(b, [_, _, _, _, _, _, _, _, _], -1);
  expectInvalidMove(b, [X, X, X, X, X, X, X, X, X], 0);
  expectInvalidMove(b, [O, O, O, O, O, O, O, O, O], 1);

  expectInvalidMove(b, [O, O, O, _, _, _, _, _, _], TR);
  expectInvalidMove(b, [_, _, _, O, O, O, _, _, _], 3);
  expectInvalidMove(b, [X, _, _, _, X, _, _, _, O], 8);
  expectInvalidMove(b, [X, X, X, _, O, O, O, _, X], 2);
  expectInvalidMove(b, [X, _, O, O, X, _, X, O, X], MM);
  expectInvalidMove(b, [O, X, O, O, X, X, X, O, X], 6);
  expectInvalidMove(b, [X, X, O, O, O, X, X, O, X], 7);

  expectMove(b, [_, _, _, _, _, _, _, _, _], 4).toEqual([_, _, _, _, X, _, _, _, _]);
  expectMove(b, [_, _, _, _, _, _, O, O, O], 4).toEqual([_, _, _, _, X, _, O, O, O]);
  expectMove(b, [O, _, _, O, _, _, O, _, _], 5).toEqual([O, _, _, O, _, X, O, _, _]);
  expectMove(b, [_, X, _, _, X, _, _, X, _], 6).toEqual([_, X, _, _, X, _, O, X, _]);
  expectMove(b, [_, _, X, _, _, X, _, _, O], 7).toEqual([_, _, X, _, _, X, _, O, O]);
  expectMove(b, [_, _, X, _, X, _, X, _, _], TL).toEqual([O, _, X, _, X, _, X, _, _]);

  expectMove(b, [X, X, X, _, O, O, O, _, X], 3).toEqual([X, X, X, O, O, O, O, _, X]);
  expectMove(b, [X, _, O, O, X, _, X, O, X], 5).toEqual([X, _, O, O, X, O, X, O, X]);
});

test('Full Game', () => {
  const b = new Board();
  b.move(MM);
  b.move(TL);
  b.move(ML);
  b.move(MR);
  b.move(BL);
  b.move(TR);
  b.move(BR);
  b.move(TM);

  expect(b.checkWin()).toBe(O);
  expect(b.board).toEqual([O, O, O, X, X, O, X, _, X]);
});

test('Symmetries', () => {
  expect(new Board([X, O, _, _, _, _, _, _, _]).symmetries()).toEqual([
    [1, 2, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 1, 0, 0, 2, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 2, 1],
    [0, 0, 0, 2, 0, 0, 1, 0, 0],
    [0, 2, 1, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 2, 0, 0, 1],
    [0, 0, 0, 0, 0, 0, 1, 2, 0],
    [1, 0, 0, 2, 0, 0, 0, 0, 0],
  ]);
});

test('Fuzzy Arrays Equal', () => {
  expect(fuzzyArraysEqual([1, 2, 3], [1, 2, 3])).toBe(true);
  expect(fuzzyArraysEqual([1, 2, 3], [2, 2, 3])).toBe(false);
  expect(fuzzyArraysEqual([1, 2, 3], [null, 2, 3])).toBe(true);
  expect(fuzzyArraysEqual([1, 2, 3], [null, 3, 3])).toBe(false);
});
