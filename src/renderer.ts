export type Point = { x: number; y: number };

export type Direction = "UP" | "DOWN" | "LEFT" | "RIGHT";

export type Snake = {
  segments: Point[]; // head is segments[0]
  direction: Direction;
};

export type Food = {
  position: Point;
};

export type GridConfig = {
  width: number;
  height: number;
};

export type PlayingState = {
  status: "playing";
  grid: GridConfig;
  snake: Snake;
  food: Food;
  score: number;
};

export type GameOverState = {
  status: "gameover";
  grid: GridConfig;
  snake: Snake;
  food: Food;
  score: number;
  reason: string;
};

export type GameState = PlayingState | GameOverState;

export function renderGame(state: GameState): string {
  const { grid, snake, food, score } = state;
  const { width, height } = grid;

  // Build char grid
  const cells: string[][] = Array.from({ length: height }, () =>
    Array(width).fill("."),
  );

  // Place food (only when playing)
  if (state.status === "playing") {
    const { x, y } = food.position;
    if (x >= 0 && x < width && y >= 0 && y < height) {
      cells[y][x] = "*";
    }
  }

  // Place snake body then head (head overwrites body if overlapping)
  for (let i = snake.segments.length - 1; i >= 0; i--) {
    const { x, y } = snake.segments[i];
    if (x >= 0 && x < width && y >= 0 && y < height) {
      cells[y][x] = i === 0 ? "@" : "#";
    }
  }

  const topBorder = "+" + "-".repeat(width) + "+";
  const lines: string[] = [topBorder];
  for (let row = 0; row < height; row++) {
    lines.push("|" + cells[row].join("") + "|");
  }
  lines.push(topBorder);

  if (state.status === "gameover") {
    lines.push(`GAME OVER \u2014 ${state.reason}`);
    lines.push(`Final Score: ${score}`);
  } else {
    lines.push(`Score: ${score}`);
  }

  return lines.join("\n");
}
