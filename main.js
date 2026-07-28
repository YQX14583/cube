import { createCubeViewer } from "./cube/cube.js";
import {
  createPhotoScanner,
  recognizeCornerPhotos,
} from "./cube/photo-recognition.js";

const canvas = document.querySelector("#cubeCanvas");

const cubeViewer = createCubeViewer(canvas);

// 你以后主要在这个文件里学习和编写按钮、上传及 HTTP 交互。
// 复杂的 3D 代码已经封装在 cube/cube.js 中。
const scrambleButton = document.querySelector("#scrambleButton");
const solveButton = document.querySelector("#solveButton");
const photoDialogButton = document.querySelector("#photoDialogButton");
const photoDialog = document.querySelector("#photoDialog");
const closePhotoDialogButton = document.querySelector(
  "#closePhotoDialogButton",
);
const recognizeButton = document.querySelector("#recognizeButton");
const resetPhotoButton = document.querySelector("#resetPhotoButton");
const urfPhotoInput = document.querySelector("#urfPhotoInput");
const dlbPhotoInput = document.querySelector("#dlbPhotoInput");
const statusMessage = document.querySelector("#statusMessage");
const photoStatusMessage = document.querySelector("#photoStatusMessage");
const urfScanner = createPhotoScanner(
  document.querySelector("#urfPhotoCanvas"),
  "urf",
);
const dlbScanner = createPhotoScanner(
  document.querySelector("#dlbPhotoCanvas"),
  "dlb",
);

let stepCount = 0;
let automaticAction = false;
let photoImporting = false;

cubeViewer.onMove(function (move) {
  if (automaticAction) return;

  stepCount += 1;
  statusMessage.textContent =
    `完成步骤 ${move}，当前共操作 ${stepCount} 步`;
});

function updateRecognizeButton() {
  recognizeButton.disabled =
    !urfScanner.hasImage() || !dlbScanner.hasImage();
}

function resetPhotoUpload() {
  urfPhotoInput.value = "";
  dlbPhotoInput.value = "";
  urfScanner.reset();
  dlbScanner.reset();
  photoStatusMessage.textContent = "请先选择两张照片。";
  updateRecognizeButton();
}

photoDialogButton.addEventListener("click", function () {
  resetPhotoUpload();
  photoDialog.showModal();
});

closePhotoDialogButton.addEventListener("click", function () {
  if (photoImporting) return;
  resetPhotoUpload();
  photoDialog.close();
});

resetPhotoButton.addEventListener("click", function () {
  if (photoImporting) return;
  resetPhotoUpload();
});

photoDialog.addEventListener("cancel", function (event) {
  if (photoImporting) {
    event.preventDefault();
    return;
  }
  resetPhotoUpload();
});

async function loadPhoto(input, scanner) {
  const file = input.files[0];
  if (!file) return;

  try {
    photoStatusMessage.textContent = `正在读取 ${file.name}…`;
    await scanner.load(file);
    input.value = "";
    photoStatusMessage.textContent =
      "照片已载入，请拖动白点让辅助框对齐色块";
  } catch {
    input.value = "";
    photoStatusMessage.textContent =
      "无法读取这张图片，请换一张常见格式的照片";
  }

  updateRecognizeButton();
}

urfPhotoInput.addEventListener("change", function () {
  loadPhoto(urfPhotoInput, urfScanner);
});

dlbPhotoInput.addEventListener("change", function () {
  loadPhoto(dlbPhotoInput, dlbScanner);
});

scrambleButton.addEventListener("click", async function () {
  stepCount = 0;
  automaticAction = true;
  scrambleButton.disabled = true;
  solveButton.disabled = true;
  photoDialogButton.disabled = true;
  statusMessage.textContent = "正在快速打乱…";

  try {
    const moves = await cubeViewer.scramble();
    statusMessage.textContent = `打乱完成：${moves.join(" ")}`;
  } finally {
    automaticAction = false;
    scrambleButton.disabled = false;
    solveButton.disabled = false;
    photoDialogButton.disabled = false;
  }
});

recognizeButton.addEventListener("click", async function () {
  stepCount = 0;
  automaticAction = true;
  photoImporting = true;
  scrambleButton.disabled = true;
  solveButton.disabled = true;
  photoDialogButton.disabled = true;
  recognizeButton.disabled = true;
  resetPhotoButton.disabled = true;
  closePhotoDialogButton.disabled = true;
  urfPhotoInput.disabled = true;
  dlbPhotoInput.disabled = true;
  photoStatusMessage.textContent = "正在识别 54 个色块并检查魔方状态…";
  let imported = false;

  try {
    const recognition = recognizeCornerPhotos(urfScanner, dlbScanner);
    await cubeViewer.importFacelets(recognition.facelets);
    imported = true;
    statusMessage.textContent =
      `照片导入完成，识别平均色差 ${recognition.averageDistance.toFixed(1)}`;
  } catch (error) {
    photoStatusMessage.textContent =
      error instanceof Error ? error.message : "照片识别失败，请重新校准";
  } finally {
    automaticAction = false;
    photoImporting = false;
    scrambleButton.disabled = false;
    solveButton.disabled = false;
    photoDialogButton.disabled = false;
    resetPhotoButton.disabled = false;
    closePhotoDialogButton.disabled = false;
    urfPhotoInput.disabled = false;
    dlbPhotoInput.disabled = false;

    if (imported) {
      resetPhotoUpload();
      photoDialog.close();
    } else {
      updateRecognizeButton();
    }
  }
});

solveButton.addEventListener("click", async function () {
  stepCount = 0;
  automaticAction = true;
  scrambleButton.disabled = true;
  solveButton.disabled = true;
  photoDialogButton.disabled = true;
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
    automaticAction = false;
    scrambleButton.disabled = false;
    solveButton.disabled = false;
    photoDialogButton.disabled = false;
  }
});
