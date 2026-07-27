import type { CubeVisionApi } from "@/src/contracts";
import { createSolvedState, validateStickerCounts } from "@/src/cube-engine/core/state";

export const mockCubeVisionApi: CubeVisionApi = {
  async recognize(photos) {
    await new Promise<void>((resolve) => window.setTimeout(resolve, 900));
    if (photos.length !== 6) {
      return { ok: false, message: "请先提供六个面的照片" };
    }
    return { ok: true, state: createSolvedState(), confidence: 0.96 };
  },
  validate: validateStickerCounts,
};
