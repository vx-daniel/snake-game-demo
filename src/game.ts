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

export function moveSnake(state: GameState): void {
  const head = state.snake[0];
  const newHead: Point = { x: head.x, y: head.y };

  switch (state.direction) {
    case "up":
      newHead.y -= 1;
      break;
    case "down":
      newHead.y += 1;
      break;
    case "left":
      newHead.x -= 1;
      break;
    case "right":
      newHead.x += 1;
      break;
  }

  state.snake.unshift(newHead);

  if (state.shouldGrow) {
    state.shouldGrow = false;
  } else {
    state.snake.pop();
  }
}

export function checkWallCollision(
  head: Point,
  gridSize: { width: number; height: number },
): boolean {
  return (
    head.x < 0 ||
    head.x >= gridSize.width ||
    head.y < 0 ||
    head.y >= gridSize.height
  );
}

export function checkSelfCollision(snake: Point[]): boolean {
  const head = snake[0];
  return snake.some((seg, i) => i > 0 && seg.x === head.x && seg.y === head.y);
}

export function spawnFood(
  snake: Point[],
  gridSize: { width: number; height: number },
): Point | null {
  const occupied = new Set(snake.map((p) => `${p.x},${p.y}`));
  const empty: Point[] = [];
  for (let y = 0; y < gridSize.height; y++) {
    for (let x = 0; x < gridSize.width; x++) {
      if (!occupied.has(`${x},${y}`)) {
        empty.push({ x, y });
      }
    }
  }
  if (empty.length === 0) return null;
  return empty[Math.floor(Math.random() * empty.length)];
}

export function handleDeath(state: GameState): GameState {
  state.lives -= 1;

  if (state.lives > 0) {
    const { snake, direction } = resetSnake();
    state.snake = snake;
    state.direction = direction;
    state.shouldGrow = false;
  } else {
    state.gameOver = true;
  }

  return state;
}

export function checkEating(
  state: GameState,
  gridSize: { width: number; height: number },
): boolean {
  const head = state.snake[0];
  if (head.x !== state.food.x || head.y !== state.food.y) return false;
  state.score += 10;
  state.shouldGrow = true;
  const newFood = spawnFood(state.snake, gridSize);
  if (newFood !== null) {
    state.food = newFood;
  }
  return true;
}
