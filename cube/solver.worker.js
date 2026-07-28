import min2phase from "min2phase.js";

// 求解表的初始化比较耗时，放在 Worker 中就不会卡住 3D 动画。
min2phase.initFull();
self.postMessage({ type: "ready" });

self.addEventListener("message", (event) => {
  if (event.data?.type !== "solve") return;

  const { id, moves } = event.data;

  try {
    // 先由全部已完成动作重建“当前局面”，再从局面计算新解法。
    // 这里没有把 moves 倒序作为答案。
    const facelets = min2phase.fromScramble(`${moves.join(" ")} `);
    const result = min2phase.solve(facelets).trim();

    if (result.startsWith("Error")) {
      throw new Error(`求解器无法处理当前状态（${result}）`);
    }

    const solution = result === "" ? [] : result.split(/\s+/);
    const verification = min2phase.fromScramble(
      `${moves.concat(solution).join(" ")} `,
    );
    const solved = "UUUUUUUUURRRRRRRRRFFFFFFFFFDDDDDDDDDLLLLLLLLLBBBBBBBBB";

    if (verification !== solved) {
      throw new Error("求解结果校验失败");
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
