import min2phase from "min2phase.js";

function invertMoves(moves) {
  return [...moves].reverse().map((move) => {
    if (move.endsWith("2")) return move;
    return move.endsWith("'") ? move[0] : `${move}'`;
  });
}

// 求解表的初始化比较耗时，放在 Worker 中就不会卡住 3D 动画。
min2phase.initFull();
self.postMessage({ type: "ready" });

self.addEventListener("message", (event) => {
  if (!["solve", "solve-facelets"].includes(event.data?.type)) return;

  const { id, moves = [], facelets } = event.data;

  try {
    // 普通还原从动作记录重建当前局面；照片导入则直接使用 54 格状态。
    const cubeState =
      event.data.type === "solve"
        ? min2phase.fromScramble(`${moves.join(" ")} `)
        : facelets;
    const result = min2phase.solve(cubeState).trim();

    if (result.startsWith("Error")) {
      const reason =
        event.data.type === "solve-facelets"
          ? "照片组合不是合法的三阶魔方状态"
          : "求解器无法处理当前状态";
      throw new Error(`${reason}（${result}）`);
    }

    const solution = result === "" ? [] : result.split(/\s+/);
    const solved = "UUUUUUUUURRRRRRRRRFFFFFFFFFDDDDDDDDDLLLLLLLLLBBBBBBBBB";

    if (event.data.type === "solve") {
      const verification = min2phase.fromScramble(
        `${moves.concat(solution).join(" ")} `,
      );

      if (verification !== solved) {
        throw new Error("求解结果校验失败");
      }
    } else {
      const setupMoves = invertMoves(solution);
      const verification = min2phase.fromScramble(
        `${setupMoves.join(" ")} `,
      );

      if (verification !== cubeState) {
        throw new Error("照片状态校验失败");
      }
    }

    self.postMessage({ type: "result", id, solution });
  } catch (error) {
    self.postMessage({
      type: "error",
      id,
      message: error instanceof Error ? error.message : "自动还原失败",
    });
  }
});
