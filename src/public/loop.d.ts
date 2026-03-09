import type { GameState, Point } from "./game.js";

export declare const TICK_RATE: number;
export declare const TICK_INTERVAL: number;
export declare function tick(state: GameState, pendingDirs: Point[], gridSize: number): GameState;
export declare function startLoop(canvas: HTMLCanvasElement): void;
