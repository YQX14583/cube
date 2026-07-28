import { createCubeViewer } from "./cube/cube.js";

const canvas = document.querySelector("#cubeCanvas");

const cubeViewer = createCubeViewer(canvas);

// 你以后主要在这个文件里学习和编写按钮、上传及 HTTP 交互。
// 复杂的 3D 代码已经封装在 cube/cube.js 中。
const scrambleButton = document.querySelector("#scrambleButton");
const solveButton = document.querySelector("#solveButton");
const statusMessage = document.querySelector("#statusMessage");

cubeViewer.onMove(function (move, snapshot) {
  statusMessage.textContent =
    `完成步骤 ${move}，当前共操作 ${snapshot.moveHistory.length} 步`;
});

scrambleButton.addEventListener("click", async function () {
  scrambleButton.disabled = true;
  solveButton.disabled = true;
  statusMessage.textContent = "正在快速打乱…";

  try {
    const moves = await cubeViewer.scramble();
    statusMessage.textContent = `打乱完成：${moves.join(" ")}`;
  } finally {
    scrambleButton.disabled = false;
    solveButton.disabled = false;
  }
});

solveButton.addEventListener("click", async function () {
  scrambleButton.disabled = true;
  solveButton.disabled = true;
  statusMessage.textContent = "正在根据当前局面计算标准解法…";

  try {
    const solution = await cubeViewer.solve();
    statusMessage.textContent =
      solution.length === 0
        ? "魔方已经是还原状态"
        : `自动还原完成：${solution.join(" ")}`;
  } catch (error) {
    statusMessage.textContent =
      error instanceof Error ? error.message : "自动还原失败，请再试一次";
  } finally {
    scrambleButton.disabled = false;
    solveButton.disabled = false;
  }
});
