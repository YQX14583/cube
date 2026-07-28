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

scrambleButton.addEventListener("click", function () {
  statusMessage.textContent = "点击了自动打乱按钮";
});

solveButton.addEventListener("click", function () {
  statusMessage.textContent = "点击了自动还原按钮";
});
