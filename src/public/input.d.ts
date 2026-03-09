import type { Point } from "./game.js";

export declare function changeDirection(currentDir: Point, newDir: Point): Point;
export declare const KEY_TO_DIR: Readonly<Record<string, Point>>;
export declare const inputQueue: Point[];
export declare function drainInput(): Point[];
export declare function setupInput(getCurrentDir: () => Point): void;
