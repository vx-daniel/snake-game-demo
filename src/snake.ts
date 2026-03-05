import { Point, Direction, movePoint, pointsEqual, oppositeDirection } from './types';

export type Snake = { body: Point[]; direction: Direction };

export function createSnake(start: Point, direction: Direction, length: number): Snake {
  const oppDir = oppositeDirection(direction);
  const body: Point[] = [start];
  for (let i = 1; i < length; i++) {
    body.push(movePoint(body[i - 1], oppDir));
  }
  return { body, direction };
}

export function moveSnake(snake: Snake): Snake {
  const newHead = movePoint(snake.body[0], snake.direction);
  return { body: [newHead, ...snake.body.slice(0, -1)], direction: snake.direction };
}

export function growSnake(snake: Snake): Snake {
  const newHead = movePoint(snake.body[0], snake.direction);
  return { body: [newHead, ...snake.body], direction: snake.direction };
}

export function changeDirection(snake: Snake, newDir: Direction): Snake {
  if (newDir === oppositeDirection(snake.direction)) return snake;
  return { ...snake, direction: newDir };
}

export function snakeHead(snake: Snake): Point {
  return snake.body[0];
}

export function snakeBody(snake: Snake): Point[] {
  return snake.body.slice(1);
}

export function snakeCollidesWithSelf(snake: Snake): boolean {
  const head = snake.body[0];
  return snake.body.slice(1).some(seg => pointsEqual(head, seg));
}
