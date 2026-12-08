import Board, { isClientMessage, Move, Square, type GameState, type ServerMessage } from './TTT';

const PORT = 666;
const FLAG = 'flag{hi}';
const TIME_LIMIT = 1000 * 60;
const TOTAL_GAMES = 1000;
const GAMES_PER_DIFFICULTY = 10;

const START_DIFFICULTY = 0;
const MAX_DIFFICULTY = 5;

function resetGameState(): GameState {
  return {
    deadline: new Date(Date.now() + TIME_LIMIT),
    totalGames: TOTAL_GAMES,
    difficulty: START_DIFFICULTY,
    wins: 0,
    losses: 0,
    draws: 0,
    board: new Board(),
  };
}

function makePlayerMove(ws: Bun.ServerWebSocket<GameState>, move: Move) {
  const board = ws.data.board;
  if (board === null) throw new Error('No game is running');
  board.move(move);
}

function checkGameOver(ws: Bun.ServerWebSocket<any>, playerIsX: boolean) {
  const state = ws.data;
  if (state.board === null) throw new Error('No game is running');

  let gameOver = false;
  const winner = state.board.checkWin();
  if (winner) {
    gameOver = true;
    if ((winner === Square.O && !playerIsX) || (winner === Square.X && playerIsX)) state.wins++;
    else state.losses++;
  } else if (state.board.availableMoves().length === 0) {
    gameOver = true;
    state.draws++;
  }

  let newGame = false;
  if (gameOver) {
    const gameNumber = state.draws + state.wins + state.losses;
    if (gameNumber >= state.totalGames) {
      state.board = null;

      if (state.losses > 0 || ws.data.deadline < new Date()) {
        send(ws, { message: 'failure' });
      } else {
        send(ws, { message: 'success', flag: FLAG });
      }

      return null;
    } else {
      state.board = new Board();
      newGame = true;
      if (gameNumber % GAMES_PER_DIFFICULTY === 0 && state.difficulty < MAX_DIFFICULTY) {
        state.difficulty++;
      }
    }
  }

  return newGame;
}

function makeCpuMove(ws: Bun.ServerWebSocket<GameState>) {
  const state = ws.data;
  if (state.board === null) throw new Error('No game is running');
  const newGame = checkGameOver(ws, state.board.nextPlayer() === Square.O);
  if (newGame === null) return;

  if (!newGame || (state.draws + state.wins + state.losses) % 2 === 0) {
    state.board.cpuMove(state.difficulty);
  }

  if (checkGameOver(ws, state.board.nextPlayer() === Square.X) === null) return;

  send(ws, {
    message: 'yourMove',
    deadline: state.deadline.getTime(),
    totalGames: state.totalGames,
    difficulty: state.difficulty,
    wins: state.wins,
    losses: state.losses,
    draws: state.draws,
    board: state.board.board,
  });
}

function send(ws: Bun.ServerWebSocket<any>, message: ServerMessage) {
  ws.send(JSON.stringify(message));
}

const server = Bun.serve({
  port: PORT,
  fetch(req, server) {
    if (
      server.upgrade(req, {
        data: resetGameState(),
      })
    ) {
      return undefined;
    }

    // handle HTTP request normally
    return new Response(Bun.file('./index.html'));
  },
  websocket: {
    data: {} as GameState,

    open(ws) {
      makeCpuMove(ws);
    },

    message(ws, message) {
      const clientMessage = JSON.parse(String(message));
      if (!isClientMessage(clientMessage)) throw new TypeError('Invalid client message', { cause: message });

      switch (clientMessage.message) {
        case 'move':
          makePlayerMove(ws, clientMessage.move);
          break;

        case 'restart':
          ws.data = resetGameState();
          break;
      }

      makeCpuMove(ws);
    },

    error(error, ws) {
      console.error(ws.remoteAddress, error);
      send(ws, { message: 'error', error: String(error) });
      ws.data.board = null;
    },
  },
});

console.log(`Listening on http://${server.hostname}:${server.port}`);
