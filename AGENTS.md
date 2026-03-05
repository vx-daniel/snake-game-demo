# snake-game

A terminal-based Snake game written in TypeScript, designed for testability.

## Commands

```bash
bun test          # run all tests
bun test --watch  # watch mode
bun run start     # play the game in terminal
```

## Conventions

- Game logic is pure and separated from rendering — all core modules are side-effect-free
- Each module has a corresponding test in `tests/<name>.test.ts`
- TypeScript strict mode
- Use discriminated unions for game state
- All coordinates are `{ x: number; y: number }` (origin top-left)
- Grid is a fixed-size rectangle; snake wraps or dies at walls depending on config
- No external dependencies — stdlib + bun only
