import {
  CUBE_COLORS,
  CUBE_FACES,
  type CubeColor,
  type CubeFace,
  type CubeState,
} from "../../contracts/cube.ts";
import type {
  ValidationIssue,
  ValidationResult,
} from "../../contracts/photo.ts";

const SOLVED_FACE_COLORS: Record<CubeFace, CubeColor> = {
  U: "white",
  R: "red",
  F: "green",
  D: "yellow",
  L: "orange",
  B: "blue",
};

export function createSolvedState(): CubeState {
  return Object.fromEntries(
    CUBE_FACES.map((face) => [
      face,
      Array<CubeColor>(9).fill(SOLVED_FACE_COLORS[face]),
    ]),
  ) as Record<CubeFace, CubeColor[]>;
}

export function validateStickerCounts(state: CubeState): ValidationResult {
  const issues: ValidationIssue[] = [];
  const counts = new Map<CubeColor, number>(
    CUBE_COLORS.map((color) => [color, 0]),
  );

  for (const face of CUBE_FACES) {
    const stickers = state[face];
    if (!stickers || stickers.length !== 9) {
      issues.push({
        code: "INVALID_FACE_SIZE",
        message: `${face} 面必须包含 9 个色块`,
        face,
      });
      continue;
    }

    for (const color of stickers) {
      counts.set(color, (counts.get(color) ?? 0) + 1);
    }
  }

  for (const color of CUBE_COLORS) {
    if (counts.get(color) !== 9) {
      issues.push({
        code: "INVALID_COLOR_COUNT",
        message: `${color} 应有 9 个色块，当前为 ${counts.get(color) ?? 0} 个`,
      });
    }
  }

  return issues.length === 0 ? { valid: true } : { valid: false, issues };
}
