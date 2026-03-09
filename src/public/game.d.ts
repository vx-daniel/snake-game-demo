export interface Point {
  x: number;
  y: number;
}

export interface GameState {
  snake: Point[];
  direction: Point;
  food: Point;
  score: number;
  lives: number;
  gameOver: boolean;
}

export declare const GRID_SIZE: number;
export declare const CELL_SIZE: number;
export declare const DIR_UP: Readonly<{ x: 0; y: -1 }>;
export declare const DIR_DOWN: Readonly<{ x: 0; y: 1 }>;
export declare const DIR_LEFT: Readonly<{ x: -1; y: 0 }>;
export declare const DIR_RIGHT: Readonly<{ x: 1; y: 0 }>;
export declare function resetSnake(): { snake: Point[]; direction: Point };
export declare function spawnFood(snake: Point[], gridSize: number): Point;
export declare function handleEating(
  state: GameState,
  gridSize: number,
): { state: GameState; ate: boolean };
export declare function initGame(): GameState;
export declare function handleDeath(state: GameState): GameState;
