import type { CubeFace, CubeState } from "./cube";

export type CubeFacePhoto = {
  face: CubeFace;
  file: File;
  rotation: 0 | 90 | 180 | 270;
};

export type RecognitionOptions = {
  allowManualCorrection?: boolean;
};

export type ValidationIssue = {
  code: string;
  message: string;
  face?: CubeFace;
  stickerIndex?: number;
};

export type ValidationResult =
  | { valid: true }
  | { valid: false; issues: ValidationIssue[] };

export type RecognitionResult =
  | { ok: true; state: CubeState; confidence: number }
  | { ok: false; message: string; issues?: ValidationIssue[] };

export interface CubeVisionApi {
  recognize(
    photos: CubeFacePhoto[],
    options?: RecognitionOptions,
  ): Promise<RecognitionResult>;
  validate(state: CubeState): ValidationResult;
}
