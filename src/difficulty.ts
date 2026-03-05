export interface DifficultyConfig {
  initialSpeed: number;
  speedIncrement: number;
  maxSpeed: number;
  pointsPerSpeedUp: number;
}

const DEFAULTS: DifficultyConfig = {
  initialSpeed: 200,
  speedIncrement: 15,
  maxSpeed: 50,
  pointsPerSpeedUp: 5,
};

export function createDifficulty(config?: Partial<DifficultyConfig>): DifficultyConfig {
  return { ...DEFAULTS, ...config };
}

export function getTickInterval(difficulty: DifficultyConfig, score: number): number {
  const s = Math.max(0, score);
  return Math.max(
    difficulty.maxSpeed,
    difficulty.initialSpeed - Math.floor(s / difficulty.pointsPerSpeedUp) * difficulty.speedIncrement,
  );
}
