import type { Point, GameState } from "./game.js";

export declare function moveSnake(state: GameState): GameState;
export declare function checkWallCollision(head: Point, gridSize: number): boolean;
export declare function checkSelfCollision(snake: Point[]): boolean;
