export type ScoreBoard = {
  current: number;
  high: number;
  history: number[];
};

export function createScoreBoard(): ScoreBoard {
  return { current: 0, high: 0, history: [] };
}

export function updateScore(board: ScoreBoard, points: number): ScoreBoard {
  const current = board.current + points;
  const high = Math.max(board.high, current);
  return { ...board, current, high };
}

export function finalizeScore(board: ScoreBoard): ScoreBoard {
  const history = [...board.history, board.current].slice(-10);
  return { current: 0, high: board.high, history };
}

export function formatScore(score: number): string {
  return String(score).padStart(6, "0");
}
