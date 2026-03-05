import { describe, it, expect } from 'bun:test';
import { keyToDirection, formatGameOver } from '../src/index';

describe('keyToDirection', () => {
  it('maps arrow up to UP', () => {
    expect(keyToDirection('\x1b[A')).toBe('UP');
  });
  it('maps w to UP', () => {
    expect(keyToDirection('w')).toBe('UP');
  });
  it('maps W to UP', () => {
    expect(keyToDirection('W')).toBe('UP');
  });

  it('maps arrow down to DOWN', () => {
    expect(keyToDirection('\x1b[B')).toBe('DOWN');
  });
  it('maps s to DOWN', () => {
    expect(keyToDirection('s')).toBe('DOWN');
  });
  it('maps S to DOWN', () => {
    expect(keyToDirection('S')).toBe('DOWN');
  });

  it('maps arrow left to LEFT', () => {
    expect(keyToDirection('\x1b[D')).toBe('LEFT');
  });
  it('maps a to LEFT', () => {
    expect(keyToDirection('a')).toBe('LEFT');
  });
  it('maps A to LEFT', () => {
    expect(keyToDirection('A')).toBe('LEFT');
  });

  it('maps arrow right to RIGHT', () => {
    expect(keyToDirection('\x1b[C')).toBe('RIGHT');
  });
  it('maps d to RIGHT', () => {
    expect(keyToDirection('d')).toBe('RIGHT');
  });
  it('maps D to RIGHT', () => {
    expect(keyToDirection('D')).toBe('RIGHT');
  });

  it('maps q to quit', () => {
    expect(keyToDirection('q')).toBe('quit');
  });
  it('maps bare escape to quit', () => {
    expect(keyToDirection('\x1b')).toBe('quit');
  });

  it('returns null for unknown keys', () => {
    expect(keyToDirection('z')).toBeNull();
    expect(keyToDirection('1')).toBeNull();
    expect(keyToDirection(' ')).toBeNull();
  });
});

describe('formatGameOver', () => {
  it('contains GAME OVER', () => {
    const output = formatGameOver(42, 'hit wall');
    expect(output).toContain('GAME OVER');
  });
  it('contains the reason', () => {
    const output = formatGameOver(42, 'hit wall');
    expect(output).toContain('hit wall');
  });
  it('contains the score', () => {
    const output = formatGameOver(42, 'hit wall');
    expect(output).toContain('Score: 42');
  });
  it('contains play again prompt', () => {
    const output = formatGameOver(42, 'hit wall');
    expect(output).toContain('Play again? (y/n)');
  });
});
