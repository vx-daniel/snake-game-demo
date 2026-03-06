import { type Direction } from './types.ts';
import { createGame, tick } from './game.ts';
import { createInputQueue, enqueueDirection, processInput } from './input.ts';
import { renderGame } from './renderer.ts';

/**
 * Maps a raw key string to a game Direction, 'quit', or null.
 */
export function keyToDirection(key: string): Direction | 'quit' | null {
  switch (key) {
    case '\x1b[A':
    case 'w':
    case 'W':
      return 'UP';
    case '\x1b[B':
    case 's':
    case 'S':
      return 'DOWN';
    case '\x1b[D':
    case 'a':
    case 'A':
      return 'LEFT';
    case '\x1b[C':
    case 'd':
    case 'D':
      return 'RIGHT';
    case 'q':
    case '\x1b':
      return 'quit';
    default:
      return null;
  }
}

/**
 * Returns the game-over screen text with final score and play-again prompt.
 */
export function formatGameOver(score: number, reason: string): string {
  return [
    '',
    'GAME OVER',
    `Reason: ${reason}`,
    `Score: ${score}`,
    '',
    'Play again? (y/n)',
  ].join('\n');
}

/**
 * Starts the game loop. Side-effectful — reads stdin, writes stdout.
 */
export function startGame(tickMs = 150): void {
  process.stdin.setRawMode(true);
  process.stdin.resume();
  process.stdin.setEncoding('utf8');

  let state = createGame(20, 15);
  let queue = createInputQueue('RIGHT');
  let awaitingPlayAgain = false;
  let intervalId: ReturnType<typeof setInterval> | null = null;

  function cleanup() {
    if (intervalId !== null) clearInterval(intervalId);
    process.stdin.setRawMode(false);
    process.stdin.pause();
  }

  function exit() {
    cleanup();
    process.exit(0);
  }

  process.stdin.on('data', (key: string) => {
    if (awaitingPlayAgain) {
      if (key === 'y' || key === 'Y') {
        awaitingPlayAgain = false;
        state = createGame(20, 15);
        queue = createInputQueue();
        intervalId = setInterval(runTick, tickMs);
      } else if (key === 'n' || key === 'N' || key === 'q' || key === '\x1b') {
        exit();
      }
      return;
    }

    const result = keyToDirection(key);
    if (result === 'quit') {
      exit();
    } else if (result !== null) {
      queue = enqueueDirection(queue, result);
    }
  });

  function runTick() {
    const processed = processInput(state, queue);
    state = processed.state;
    queue = processed.queue;
    state = tick(state);

    process.stdout.write('\x1b[2J\x1b[H' + renderGame(state));

    if (state.status === 'gameover') {
      if (intervalId !== null) clearInterval(intervalId);
      intervalId = null;
      awaitingPlayAgain = true;
      process.stdout.write(formatGameOver(state.score, state.reason) + '\n');
    }
  }

  // Initial render
  process.stdout.write('\x1b[2J\x1b[H' + renderGame(state));

  intervalId = setInterval(runTick, tickMs);
}

if (import.meta.main) {
  startGame();
}
