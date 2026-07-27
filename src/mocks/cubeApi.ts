import type {
  CubeApi,
  CubeListener,
  CubeMove,
  CubeSnapshot,
  CubeState,
} from "@/src/contracts";
import { createSolvedState } from "@/src/cube-engine/core/state";

const MOCK_SCRAMBLE: CubeMove[] = [
  "R",
  "U",
  "R'",
  "F2",
  "D",
  "L2",
  "B'",
  "U2",
];

let snapshot: CubeSnapshot = {
  state: createSolvedState(),
  mode: "idle",
  moveHistory: [],
  animationSpeed: 1,
};

const listeners = new Set<CubeListener>();
const wait = (duration: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, duration));

function publish(patch: Partial<CubeSnapshot>) {
  snapshot = { ...snapshot, ...patch };
  listeners.forEach((listener) => listener(snapshot));
}

export const mockCubeApi: CubeApi = {
  async scramble() {
    publish({ mode: "scrambling" });
    await wait(650);
    publish({
      mode: "idle",
      moveHistory: [...snapshot.moveHistory, ...MOCK_SCRAMBLE],
    });
    return { ok: true, moves: [...MOCK_SCRAMBLE] };
  },
  async solve() {
    publish({ mode: "solving" });
    await wait(900);
    const moves: CubeMove[] = ["U2", "B", "L2", "D'", "F2", "R", "U'", "R'"];
    publish({ mode: "idle", state: createSolvedState() });
    return { ok: true, moves, moveCount: moves.length };
  },
  pause() {
    publish({ mode: "idle" });
  },
  resume() {},
  cancel() {
    publish({ mode: "idle" });
  },
  async applyMove(move) {
    publish({ mode: "animating" });
    await wait(220);
    publish({
      mode: "idle",
      moveHistory: [...snapshot.moveHistory, move],
    });
  },
  async applyImportedState(state: CubeState) {
    publish({ state });
  },
  setAnimationSpeed(animationSpeed) {
    publish({ animationSpeed });
  },
  getSnapshot() {
    return snapshot;
  },
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};
