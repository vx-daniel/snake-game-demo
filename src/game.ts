export interface Point {
  x: number;
  y: number;
}

export type Direction = "up" | "down" | "left" | "right";

export interface GameState {
  snake: Point[];
  direction: Direction;
  food: Point;
  score: number;
  lives: number;
  gameOver: boolean;
  shouldGrow: boolean;
}

export const GRID_WIDTH = 20;
export const GRID_HEIGHT = 20;
export const CELL_SIZE = 20;
export const DEFAULT_LIVES = 3;

export function resetSnake(): { snake: Point[]; direction: Direction } {
  return {
    snake: [
      { x: 10, y: 10 },
      { x: 9, y: 10 },
      { x: 8, y: 10 },
    ],
    direction: "right",
  };
}

export function initGame(): GameState {
  const { snake, direction } = resetSnake();
  return {
    snake,
    direction,
    food: { x: 15, y: 15 },
    score: 0,
    lives: DEFAULT_LIVES,
    gameOver: false,
    shouldGrow: false,
  };
}
