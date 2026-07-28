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

solveButton.addEventListener("click", function () {
  statusMessage.textContent = "自动还原将在求解器阶段实现";
});
