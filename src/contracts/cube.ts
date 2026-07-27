export const CUBE_FACES = ["U", "R", "F", "D", "L", "B"] as const;
export const CUBE_COLORS = [
  "white",
  "red",
  "green",
  "yellow",
  "orange",
  "blue",
] as const;

export type CubeFace = (typeof CUBE_FACES)[number];
export type CubeColor = (typeof CUBE_COLORS)[number];
export type CubeMove =
  | "U"
  | "U'"
  | "U2"
  | "R"
  | "R'"
  | "R2"
  | "F"
  | "F'"
  | "F2"
  | "D"
  | "D'"
  | "D2"
  | "L"
  | "L'"
  | "L2"
  | "B"
  | "B'"
  | "B2";

export type CubeState = Readonly<Record<CubeFace, readonly CubeColor[]>>;
export type CubeMode =
  | "idle"
  | "dragging-layer"
  | "animating"
  | "scrambling"
  | "solving"
  | "importing-photo";

export type CubeSnapshot = {
  state: CubeState;
  mode: CubeMode;
  moveHistory: readonly CubeMove[];
  animationSpeed: number;
};

export type ScrambleOptions = {
  moveCount?: number;
  animationSpeed?: number;
};

export type ScrambleResult =
  | { ok: true; moves: CubeMove[] }
  | { ok: false; message: string };

export type SolveResult =
  | { ok: true; moves: CubeMove[]; moveCount: number }
  | { ok: false; message: string };

export type CubeListener = (snapshot: CubeSnapshot) => void;

export interface CubeApi {
  scramble(options?: ScrambleOptions): Promise<ScrambleResult>;
  solve(): Promise<SolveResult>;
  pause(): void;
  resume(): void;
  cancel(): void;
  applyMove(move: CubeMove): Promise<void>;
  applyImportedState(state: CubeState): Promise<void>;
  setAnimationSpeed(speed: number): void;
  getSnapshot(): CubeSnapshot;
  subscribe(listener: CubeListener): () => void;
}
