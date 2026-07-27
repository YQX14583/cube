import assert from "node:assert/strict";
import test from "node:test";
import { createSolvedState, validateStickerCounts } from "../src/cube-engine/core/state.ts";

test("solved state contains nine stickers of every color", () => {
  const result = validateStickerCounts(createSolvedState());
  assert.deepEqual(result, { valid: true });
});

test("invalid sticker counts return actionable issues", () => {
  const solved = createSolvedState();
  const invalid = {
    ...solved,
    U: solved.U.map((color, index) => (index === 0 ? "red" : color)),
  };
  const result = validateStickerCounts(invalid);
  assert.equal(result.valid, false);
  if (!result.valid) {
    assert.equal(result.issues.some((issue) => issue.code === "INVALID_COLOR_COUNT"), true);
  }
});
