const CANVAS_WIDTH = 600;
const CANVAS_HEIGHT = 450;

const INITIAL_POINTS = [
  [0.5, 0.08],
  [0.12, 0.28],
  [0.5, 0.48],
  [0.88, 0.28],
  [0.15, 0.78],
  [0.5, 0.94],
  [0.85, 0.78],
];

const VIEW_FACES = {
  urf: {
    U: [0, 3, 2, 1],
    R: [2, 3, 6, 5],
    F: [1, 2, 5, 4],
  },
  dlb: {
    D: [1, 0, 3, 2],
    L: [5, 4, 1, 2],
    B: [6, 5, 2, 3],
  },
};

const FACE_COLORS = {
  U: "#f4f1df",
  R: "#d9343d",
  F: "#1ca55a",
  D: "#f1c72d",
  L: "#ef7c22",
  B: "#276bd8",
};

function projectPoint(quad, u, v) {
  const [topLeft, topRight, bottomRight, bottomLeft] = quad;
  const dx1 = topRight.x - bottomRight.x;
  const dx2 = bottomLeft.x - bottomRight.x;
  const dy1 = topRight.y - bottomRight.y;
  const dy2 = bottomLeft.y - bottomRight.y;
  const sx = topLeft.x - topRight.x + bottomRight.x - bottomLeft.x;
  const sy = topLeft.y - topRight.y + bottomRight.y - bottomLeft.y;
  const denominator = dx1 * dy2 - dx2 * dy1;

  let g = 0;
  let h = 0;

  if (Math.abs(denominator) > 0.0001) {
    g = (sx * dy2 - dx2 * sy) / denominator;
    h = (dx1 * sy - sx * dy1) / denominator;
  }

  const a = topRight.x - topLeft.x + g * topRight.x;
  const b = bottomLeft.x - topLeft.x + h * bottomLeft.x;
  const d = topRight.y - topLeft.y + g * topRight.y;
  const e = bottomLeft.y - topLeft.y + h * bottomLeft.y;
  const scale = g * u + h * v + 1;

  return {
    x: (a * u + b * v + topLeft.x) / scale,
    y: (d * u + e * v + topLeft.y) / scale,
  };
}

function drawImageContain(context, image) {
  const scale = Math.min(
    CANVAS_WIDTH / image.width,
    CANVAS_HEIGHT / image.height,
  );
  const width = image.width * scale;
  const height = image.height * scale;
  const x = (CANVAS_WIDTH - width) / 2;
  const y = (CANVAS_HEIGHT - height) / 2;

  context.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  context.fillStyle = "#222222";
  context.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  context.drawImage(image, x, y, width, height);
}

function sampleAverageColor(context, point) {
  const radius = 5;
  const x = Math.max(0, Math.round(point.x) - radius);
  const y = Math.max(0, Math.round(point.y) - radius);
  const width = Math.min(radius * 2 + 1, CANVAS_WIDTH - x);
  const height = Math.min(radius * 2 + 1, CANVAS_HEIGHT - y);
  const pixels = context.getImageData(x, y, width, height).data;
  let red = 0;
  let green = 0;
  let blue = 0;
  let count = 0;

  for (let index = 0; index < pixels.length; index += 4) {
    red += pixels[index];
    green += pixels[index + 1];
    blue += pixels[index + 2];
    count += 1;
  }

  return {
    r: red / count,
    g: green / count,
    b: blue / count,
  };
}

function rgbToLab({ r, g, b }) {
  const linearize = (value) => {
    const channel = value / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : Math.pow((channel + 0.055) / 1.055, 2.4);
  };

  const red = linearize(r);
  const green = linearize(g);
  const blue = linearize(b);
  const x = (red * 0.4124 + green * 0.3576 + blue * 0.1805) / 0.95047;
  const y = red * 0.2126 + green * 0.7152 + blue * 0.0722;
  const z = (red * 0.0193 + green * 0.1192 + blue * 0.9505) / 1.08883;
  const convert = (value) =>
    value > 0.008856
      ? Math.cbrt(value)
      : 7.787 * value + 16 / 116;
  const fx = convert(x);
  const fy = convert(y);
  const fz = convert(z);

  return {
    l: 116 * fy - 16,
    a: 500 * (fx - fy),
    b: 200 * (fy - fz),
  };
}

function colorDistance(first, second) {
  return Math.hypot(
    first.l - second.l,
    first.a - second.a,
    first.b - second.b,
  );
}

function minimumAssignment(costs) {
  const size = costs.length;
  const rowPotential = new Array(size + 1).fill(0);
  const columnPotential = new Array(size + 1).fill(0);
  const matching = new Array(size + 1).fill(0);
  const previous = new Array(size + 1).fill(0);

  for (let row = 1; row <= size; row += 1) {
    matching[0] = row;
    let column = 0;
    const minimum = new Array(size + 1).fill(Infinity);
    const used = new Array(size + 1).fill(false);

    do {
      used[column] = true;
      const currentRow = matching[column];
      let delta = Infinity;
      let nextColumn = 0;

      for (let candidate = 1; candidate <= size; candidate += 1) {
        if (used[candidate]) continue;

        const value =
          costs[currentRow - 1][candidate - 1] -
          rowPotential[currentRow] -
          columnPotential[candidate];

        if (value < minimum[candidate]) {
          minimum[candidate] = value;
          previous[candidate] = column;
        }

        if (minimum[candidate] < delta) {
          delta = minimum[candidate];
          nextColumn = candidate;
        }
      }

      for (let candidate = 0; candidate <= size; candidate += 1) {
        if (used[candidate]) {
          rowPotential[matching[candidate]] += delta;
          columnPotential[candidate] -= delta;
        } else {
          minimum[candidate] -= delta;
        }
      }

      column = nextColumn;
    } while (matching[column] !== 0);

    do {
      const nextColumn = previous[column];
      matching[column] = matching[nextColumn];
      column = nextColumn;
    } while (column !== 0);
  }

  const assignment = new Array(size);
  for (let column = 1; column <= size; column += 1) {
    assignment[matching[column] - 1] = column - 1;
  }
  return assignment;
}

export function classifyFaceSamples(faceSamples) {
  const faceOrder = ["U", "R", "F", "D", "L", "B"];
  const prototypes = Object.fromEntries(
    faceOrder.map((face) => [face, rgbToLab(faceSamples[face][4])]),
  );

  for (let first = 0; first < faceOrder.length; first += 1) {
    for (let second = first + 1; second < faceOrder.length; second += 1) {
      if (
        colorDistance(
          prototypes[faceOrder[first]],
          prototypes[faceOrder[second]],
        ) < 8
      ) {
        throw new Error("两个中心色太相似，请改善光线并重新拍摄");
      }
    }
  }

  const stickers = [];
  for (const face of faceOrder) {
    faceSamples[face].forEach((rgb, index) => {
      if (index !== 4) stickers.push({ face, index, lab: rgbToLab(rgb) });
    });
  }

  const colorSlots = faceOrder.flatMap((face) =>
    new Array(8).fill(face),
  );
  const costs = stickers.map((sticker) =>
    colorSlots.map((face) => colorDistance(sticker.lab, prototypes[face])),
  );
  const assignment = minimumAssignment(costs);
  const recognized = Object.fromEntries(
    faceOrder.map((face) => [face, new Array(9).fill(null)]),
  );
  let totalDistance = 0;

  faceOrder.forEach((face) => {
    recognized[face][4] = face;
  });

  stickers.forEach((sticker, index) => {
    const slot = assignment[index];
    recognized[sticker.face][sticker.index] = colorSlots[slot];
    totalDistance += costs[index][slot];
  });

  const averageDistance = totalDistance / stickers.length;
  if (averageDistance > 42) {
    throw new Error("照片颜色差异过大，请避免阴影和反光后重新拍摄");
  }

  return {
    facelets: faceOrder.map((face) => recognized[face].join("")).join(""),
    recognized,
    averageDistance,
  };
}

export function createPhotoScanner(canvas, view) {
  if (!VIEW_FACES[view]) {
    throw new Error(`未知的照片视角：${view}`);
  }

  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;

  const context = canvas.getContext("2d", { willReadFrequently: true });
  const imageCanvas = document.createElement("canvas");
  imageCanvas.width = CANVAS_WIDTH;
  imageCanvas.height = CANVAS_HEIGHT;
  const imageContext = imageCanvas.getContext("2d", {
    willReadFrequently: true,
  });
  const points = INITIAL_POINTS.map(([x, y]) => ({ x, y }));
  let image = null;
  let activePoint = -1;
  let recognized = null;

  function pixelPoints() {
    return points.map((point) => ({
      x: point.x * CANVAS_WIDTH,
      y: point.y * CANVAS_HEIGHT,
    }));
  }

  function faceQuad(indices) {
    const pixels = pixelPoints();
    return indices.map((index) => pixels[index]);
  }

  function redraw() {
    context.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    if (image) {
      context.drawImage(imageCanvas, 0, 0);
    } else {
      context.fillStyle = "#eeeeee";
      context.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      context.fillStyle = "#777777";
      context.font = "22px Arial";
      context.textAlign = "center";
      context.fillText("选择照片后在这里校准", 300, 228);
    }

    context.lineWidth = 3;
    context.font = "bold 22px Arial";
    context.textAlign = "center";
    context.textBaseline = "middle";

    for (const [face, indices] of Object.entries(VIEW_FACES[view])) {
      const quad = faceQuad(indices);
      context.strokeStyle = FACE_COLORS[face];
      context.beginPath();
      context.moveTo(quad[0].x, quad[0].y);
      quad.slice(1).forEach((point) => context.lineTo(point.x, point.y));
      context.closePath();
      context.stroke();

      for (const fraction of [1 / 3, 2 / 3]) {
        const verticalStart = projectPoint(quad, fraction, 0);
        const verticalEnd = projectPoint(quad, fraction, 1);
        const horizontalStart = projectPoint(quad, 0, fraction);
        const horizontalEnd = projectPoint(quad, 1, fraction);
        context.beginPath();
        context.moveTo(verticalStart.x, verticalStart.y);
        context.lineTo(verticalEnd.x, verticalEnd.y);
        context.moveTo(horizontalStart.x, horizontalStart.y);
        context.lineTo(horizontalEnd.x, horizontalEnd.y);
        context.stroke();
      }

      const center = projectPoint(quad, 0.5, 0.5);
      context.fillStyle = "rgba(0, 0, 0, 0.72)";
      context.fillText(face, center.x, center.y);

      for (let row = 0; row < 3; row += 1) {
        for (let column = 0; column < 3; column += 1) {
          const index = row * 3 + column;
          const sample = projectPoint(
            quad,
            (column + 0.5) / 3,
            (row + 0.5) / 3,
          );
          context.beginPath();
          context.arc(sample.x, sample.y, 6, 0, Math.PI * 2);
          context.fillStyle = recognized
            ? FACE_COLORS[recognized[face][index]]
            : "rgba(255, 255, 255, 0.75)";
          context.fill();
          context.strokeStyle = "#202020";
          context.lineWidth = 1.5;
          context.stroke();
        }
      }
    }

    pixelPoints().forEach((point, index) => {
      context.beginPath();
      context.arc(point.x, point.y, index === activePoint ? 10 : 8, 0, Math.PI * 2);
      context.fillStyle = index === activePoint ? "#ffcc00" : "#ffffff";
      context.fill();
      context.strokeStyle = "#111111";
      context.lineWidth = 2;
      context.stroke();
    });
  }

  function pointerPosition(event) {
    const bounds = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - bounds.left) / bounds.width) * CANVAS_WIDTH,
      y: ((event.clientY - bounds.top) / bounds.height) * CANVAS_HEIGHT,
    };
  }

  canvas.addEventListener("pointerdown", (event) => {
    if (!image) return;

    const pointer = pointerPosition(event);
    const pixels = pixelPoints();
    let nearestDistance = 22;

    pixels.forEach((point, index) => {
      const distance = Math.hypot(point.x - pointer.x, point.y - pointer.y);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        activePoint = index;
      }
    });

    if (activePoint >= 0) {
      canvas.setPointerCapture(event.pointerId);
      event.preventDefault();
      redraw();
    }
  });

  canvas.addEventListener("pointermove", (event) => {
    if (activePoint < 0) return;

    const pointer = pointerPosition(event);
    points[activePoint].x = Math.min(
      0.98,
      Math.max(0.02, pointer.x / CANVAS_WIDTH),
    );
    points[activePoint].y = Math.min(
      0.98,
      Math.max(0.02, pointer.y / CANVAS_HEIGHT),
    );
    recognized = null;
    event.preventDefault();
    redraw();
  });

  const endDrag = (event) => {
    if (activePoint < 0) return;
    activePoint = -1;
    if (canvas.hasPointerCapture(event.pointerId)) {
      canvas.releasePointerCapture(event.pointerId);
    }
    redraw();
  };

  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);

  redraw();

  return {
    async load(file) {
      const nextImage = await createImageBitmap(file);
      image?.close();
      image = nextImage;
      drawImageContain(imageContext, image);
      recognized = null;
      redraw();
    },
    getSamples() {
      if (!image) {
        throw new Error("请先选择两张魔方照片");
      }

      return Object.fromEntries(
        Object.entries(VIEW_FACES[view]).map(([face, indices]) => {
          const quad = faceQuad(indices);
          const samples = [];

          for (let row = 0; row < 3; row += 1) {
            for (let column = 0; column < 3; column += 1) {
              const point = projectPoint(
                quad,
                (column + 0.5) / 3,
                (row + 0.5) / 3,
              );
              samples.push(sampleAverageColor(imageContext, point));
            }
          }

          return [face, samples];
        }),
      );
    },
    showRecognition(faceRecognition) {
      recognized = faceRecognition;
      redraw();
    },
    hasImage() {
      return image !== null;
    },
    reset() {
      image?.close();
      image = null;
      activePoint = -1;
      recognized = null;
      points.forEach((point, index) => {
        point.x = INITIAL_POINTS[index][0];
        point.y = INITIAL_POINTS[index][1];
      });
      imageContext.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      redraw();
    },
  };
}

export function recognizeCornerPhotos(urfScanner, dlbScanner) {
  const faceSamples = {
    ...urfScanner.getSamples(),
    ...dlbScanner.getSamples(),
  };
  const result = classifyFaceSamples(faceSamples);

  urfScanner.showRecognition(result.recognized);
  dlbScanner.showRecognition(result.recognized);
  return result;
}
