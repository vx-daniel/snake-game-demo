export type Point = { x: number; y: number };
export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export function movePoint(point: Point, direction: Direction): Point {
  switch (direction) {
    case 'UP':    return { x: point.x, y: point.y - 1 };
    case 'DOWN':  return { x: point.x, y: point.y + 1 };
    case 'LEFT':  return { x: point.x - 1, y: point.y };
    case 'RIGHT': return { x: point.x + 1, y: point.y };
  }
}

export function pointsEqual(a: Point, b: Point): boolean {
  return a.x === b.x && a.y === b.y;
}

export function oppositeDirection(dir: Direction): Direction {
  switch (dir) {
    case 'UP':    return 'DOWN';
    case 'DOWN':  return 'UP';
    case 'LEFT':  return 'RIGHT';
    case 'RIGHT': return 'LEFT';
  }
}
