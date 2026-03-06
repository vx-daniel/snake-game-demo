import { describe, it, expect } from 'bun:test';
import { movePoint, pointsEqual, oppositeDirection } from '../src/types';

describe('movePoint', () => {
  it('moves UP (y-1)', () => {
    expect(movePoint({ x: 0, y: 0 }, 'UP')).toEqual({ x: 0, y: -1 });
  });
  it('moves DOWN (y+1)', () => {
    expect(movePoint({ x: 0, y: 0 }, 'DOWN')).toEqual({ x: 0, y: 1 });
  });
  it('moves LEFT (x-1)', () => {
    expect(movePoint({ x: 0, y: 0 }, 'LEFT')).toEqual({ x: -1, y: 0 });
  });
  it('moves RIGHT (x+1)', () => {
    expect(movePoint({ x: 0, y: 0 }, 'RIGHT')).toEqual({ x: 1, y: 0 });
  });
  it('works from non-origin point', () => {
    expect(movePoint({ x: 3, y: 5 }, 'UP')).toEqual({ x: 3, y: 4 });
  });
});

describe('pointsEqual', () => {
  it('returns true for equal points', () => {
    expect(pointsEqual({ x: 2, y: 3 }, { x: 2, y: 3 })).toBe(true);
  });
  it('returns false when x differs', () => {
    expect(pointsEqual({ x: 1, y: 3 }, { x: 2, y: 3 })).toBe(false);
  });
  it('returns false when y differs', () => {
    expect(pointsEqual({ x: 2, y: 1 }, { x: 2, y: 3 })).toBe(false);
  });
});

describe('oppositeDirection', () => {
  it('UP → DOWN', () => expect(oppositeDirection('UP')).toBe('DOWN'));
  it('DOWN → UP', () => expect(oppositeDirection('DOWN')).toBe('UP'));
  it('LEFT → RIGHT', () => expect(oppositeDirection('LEFT')).toBe('RIGHT'));
  it('RIGHT → LEFT', () => expect(oppositeDirection('RIGHT')).toBe('LEFT'));
});
