import type { GameState } from "./game.js";

export declare function formatScore(score: number): string;
export declare function formatLives(lives: number): string;
export declare function updateHUD(state: GameState): void;
