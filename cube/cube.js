import * as THREE from "three";
import { TrackballControls } from "three/examples/jsm/controls/TrackballControls.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const CUBIE_SPACING = 1.025;
const TURN_DURATION = 230;
const SOLVE_TURN_DURATION = 320;
const IMPORT_TURN_DURATION = 75;
const DRAG_THRESHOLD = 18;

const STICKER_COLORS = {
  top: 0xf4f1df,
  right: 0xd9343d,
  front: 0x1ca55a,
  bottom: 0xf1c72d,
  left: 0xef7c22,
  back: 0x276bd8,
};

const MOVE_DEFINITIONS = {
  U: { axis: "y", layer: 1, angle: -Math.PI / 2 },
  D: { axis: "y", layer: -1, angle: Math.PI / 2 },
  L: { axis: "x", layer: -1, angle: Math.PI / 2 },
  R: { axis: "x", layer: 1, angle: -Math.PI / 2 },
  F: { axis: "z", layer: 1, angle: -Math.PI / 2 },
  B: { axis: "z", layer: -1, angle: Math.PI / 2 },
};

const MOVE_NAMES = Object.keys(MOVE_DEFINITIONS);
const MOVE_MODIFIERS = ["", "'", "2"];

const AXIS_VECTORS = {
  x: new THREE.Vector3(1, 0, 0),
  y: new THREE.Vector3(0, 1, 0),
  z: new THREE.Vector3(0, 0, 1),
};

const KEY_TO_MOVE = {
  Q: "U",
  W: "D",
  E: "L",
  A: "R",
  S: "F",
  D: "B",
};

function easeInOut(value) {
  return value < 0.5
    ? 4 * value * value * value
    : 1 - Math.pow(-2 * value + 2, 3) / 2;
}

function roundVector(vector) {
  vector.set(
    Math.round(vector.x),
    Math.round(vector.y),
    Math.round(vector.z),
  );
  return vector;
}

function addSticker(cubie, stickerMeshes, color, normal, position, rotation) {
  const geometry = new RoundedBoxGeometry(0.76, 0.76, 0.018, 3, 0.06);
  const material = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.35,
  });
  const sticker = new THREE.Mesh(geometry, material);

  sticker.position.set(...position);
  sticker.rotation.set(...rotation);
  sticker.userData.cubie = cubie;
  sticker.userData.normal = new THREE.Vector3(...normal);
  cubie.add(sticker);
  stickerMeshes.push(sticker);
}

function createCubie(x, y, z, stickerMeshes) {
  const cubie = new THREE.Group();
  const bodyGeometry = new RoundedBoxGeometry(0.96, 0.96, 0.96, 4, 0.1);
  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: 0x111214,
    roughness: 0.42,
    metalness: 0.04,
  });
  const body = new THREE.Mesh(bodyGeometry, bodyMaterial);

  cubie.userData.home = new THREE.Vector3(x, y, z);
  cubie.userData.grid = new THREE.Vector3(x, y, z);
  cubie.add(body);

  if (y === 1) {
    addSticker(
      cubie,
      stickerMeshes,
      STICKER_COLORS.top,
      [0, 1, 0],
      [0, 0.505, 0],
      [-Math.PI / 2, 0, 0],
    );
  }
  if (y === -1) {
    addSticker(
      cubie,
      stickerMeshes,
      STICKER_COLORS.bottom,
      [0, -1, 0],
      [0, -0.505, 0],
      [Math.PI / 2, 0, 0],
    );
  }
  if (x === 1) {
    addSticker(
      cubie,
      stickerMeshes,
      STICKER_COLORS.right,
      [1, 0, 0],
      [0.505, 0, 0],
      [0, Math.PI / 2, 0],
    );
  }
  if (x === -1) {
    addSticker(
      cubie,
      stickerMeshes,
      STICKER_COLORS.left,
      [-1, 0, 0],
      [-0.505, 0, 0],
      [0, -Math.PI / 2, 0],
    );
  }
  if (z === 1) {
    addSticker(
      cubie,
      stickerMeshes,
      STICKER_COLORS.front,
      [0, 0, 1],
      [0, 0, 0.505],
      [0, 0, 0],
    );
  }
  if (z === -1) {
    addSticker(
      cubie,
      stickerMeshes,
      STICKER_COLORS.back,
      [0, 0, -1],
      [0, 0, -0.505],
      [0, Math.PI, 0],
    );
  }

  cubie.position.set(
    x * CUBIE_SPACING,
    y * CUBIE_SPACING,
    z * CUBIE_SPACING,
  );
  return cubie;
}

function createCube(stickerMeshes, cubies) {
  const cube = new THREE.Group();

  for (let x = -1; x <= 1; x += 1) {
    for (let y = -1; y <= 1; y += 1) {
      for (let z = -1; z <= 1; z += 1) {
        if (x !== 0 || y !== 0 || z !== 0) {
          const cubie = createCubie(x, y, z, stickerMeshes);
          cubies.push(cubie);
          cube.add(cubie);
        }
      }
    }
  }

  cube.rotation.set(0.12, -0.22, 0.03);
  return cube;
}

function parseMove(move) {
  const base = move[0]?.toUpperCase();
  const definition = MOVE_DEFINITIONS[base];

  if (!definition) {
    throw new Error(`不支持的魔方步骤：${move}`);
  }

  let multiplier = 1;
  if (move.endsWith("'")) multiplier = -1;
  if (move.endsWith("2")) multiplier = 2;

  return {
    ...definition,
    angle: definition.angle * multiplier,
    notation: `${base}${move.endsWith("'") ? "'" : move.endsWith("2") ? "2" : ""}`,
  };
}

function moveNameForSlice(axis, layer, angle) {
  for (const [name, definition] of Object.entries(MOVE_DEFINITIONS)) {
    if (definition.axis === axis && definition.layer === layer) {
      const sameDirection = Math.sign(definition.angle) === Math.sign(angle);
      return sameDirection ? name : `${name}'`;
    }
  }
  return null;
}

function createScrambleMoves(count) {
  const moves = [];
  let previousFace = null;
  let previousAxis = null;

  while (moves.length < count) {
    const face = MOVE_NAMES[Math.floor(Math.random() * MOVE_NAMES.length)];
    const axis = MOVE_DEFINITIONS[face].axis;

    if (face === previousFace || axis === previousAxis) continue;

    const modifier =
      MOVE_MODIFIERS[Math.floor(Math.random() * MOVE_MODIFIERS.length)];

    moves.push(`${face}${modifier}`);
    previousFace = face;
    previousAxis = axis;
  }

  return moves;
}

function invertMoves(moves) {
  return [...moves].reverse().map((move) => {
    if (move.endsWith("2")) return move;
    return move.endsWith("'") ? move[0] : `${move}'`;
  });
}

export function createCubeViewer(canvas) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xffffff);

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(5.8, 4.6, 7.2);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  scene.add(new THREE.AmbientLight(0xffffff, 1.5));

  const mainLight = new THREE.DirectionalLight(0xffffff, 3);
  mainLight.position.set(4, 7, 5);
  scene.add(mainLight);

  const stickerMeshes = [];
  const cubies = [];
  const cube = createCube(stickerMeshes, cubies);
  scene.add(cube);

  const controls = new TrackballControls(camera, canvas);
  controls.noPan = true;
  controls.noZoom = true;
  controls.dynamicDampingFactor = 0.2;
  controls.rotateSpeed = 2;

  let queue = Promise.resolve();
  let busy = false;
  let scrambling = false;
  let solving = false;
  let importing = false;
  let moveHistory = [];
  let drag = null;
  const moveListeners = new Set();
  const solverWorker = new Worker(
    new URL("./solver.worker.js", import.meta.url),
    { type: "module" },
  );
  const solverRequests = new Map();
  let nextSolverRequestId = 1;
  let resolveSolverReady;
  let rejectSolverReady;
  const solverReady = new Promise((resolve, reject) => {
    resolveSolverReady = resolve;
    rejectSolverReady = reject;
  });

  solverWorker.addEventListener("message", (event) => {
    const message = event.data;

    if (message?.type === "ready") {
      resolveSolverReady();
      return;
    }

    const request = solverRequests.get(message?.id);
    if (!request) return;

    solverRequests.delete(message.id);
    if (message.type === "result") {
      request.resolve(message.solution);
    } else {
      request.reject(new Error(message.message ?? "自动还原失败"));
    }
  });

  solverWorker.addEventListener("error", () => {
    const error = new Error("求解器后台线程启动失败");
    rejectSolverReady(error);
    solverRequests.forEach((request) => request.reject(error));
    solverRequests.clear();
  });

  function notifyMove(move) {
    moveListeners.forEach((listener) => listener(move, getSnapshot()));
  }

  function animateSlice(axis, layer, angle, notation, duration) {
    return new Promise((resolve) => {
      busy = true;
      controls.enabled = false;

      const pivot = new THREE.Group();
      cube.add(pivot);

      const selectedCubies = cubies.filter(
        (cubie) => Math.round(cubie.userData.grid[axis]) === layer,
      );

      selectedCubies.forEach((cubie) => pivot.attach(cubie));

      const startedAt = performance.now();

      function step(now) {
        const progress = Math.min((now - startedAt) / duration, 1);
        pivot.rotation[axis] = angle * easeInOut(progress);

        if (progress < 1) {
          requestAnimationFrame(step);
          return;
        }

        pivot.rotation[axis] = angle;
        pivot.updateMatrixWorld(true);

        const rotation = new THREE.Matrix4().makeRotationAxis(
          AXIS_VECTORS[axis],
          angle,
        );

        selectedCubies.forEach((cubie) => {
          cubie.userData.grid.applyMatrix4(rotation);
          roundVector(cubie.userData.grid);

          cube.attach(cubie);
          cubie.position.copy(cubie.userData.grid).multiplyScalar(CUBIE_SPACING);
          cubie.quaternion.normalize();
        });

        cube.remove(pivot);
        busy = false;
        controls.enabled = true;

        if (notation) {
          moveHistory = [...moveHistory, notation];
          notifyMove(notation);
        }

        resolve();
      }

      requestAnimationFrame(step);
    });
  }

  function rotateSlice(
    axis,
    layer,
    angle,
    notation = null,
    duration = TURN_DURATION,
  ) {
    const task = queue.then(() =>
      animateSlice(axis, layer, angle, notation, duration),
    );
    queue = task.catch(() => {});
    return task;
  }

  function move(notation) {
    const parsed = parseMove(notation);
    return rotateSlice(
      parsed.axis,
      parsed.layer,
      parsed.angle,
      parsed.notation,
    );
  }

  async function scramble(count = 25) {
    if (scrambling || solving || importing) return [];

    scrambling = true;
    const moves = createScrambleMoves(count);

    try {
      for (const notation of moves) {
        const parsed = parseMove(notation);
        await rotateSlice(
          parsed.axis,
          parsed.layer,
          parsed.angle,
          parsed.notation,
          100,
        );
      }
    } finally {
      scrambling = false;
    }

    return moves;
  }

  async function requestSolver(message) {
    await solverReady;

    return new Promise((resolve, reject) => {
      const id = nextSolverRequestId;
      nextSolverRequestId += 1;
      solverRequests.set(id, { resolve, reject });
      solverWorker.postMessage({ ...message, id });
    });
  }

  function requestSolution(moves) {
    return requestSolver({ type: "solve", moves });
  }

  function requestFaceletSolution(facelets) {
    return requestSolver({ type: "solve-facelets", facelets });
  }

  async function solve() {
    if (solving || scrambling || importing) return [];

    solving = true;

    try {
      // 等待已经开始的那一步完成，确保送给求解器的是准确的当前局面。
      await queue;
      const solution = await requestSolution([...moveHistory]);

      for (const notation of solution) {
        const parsed = parseMove(notation);
        await rotateSlice(
          parsed.axis,
          parsed.layer,
          parsed.angle,
          parsed.notation,
          SOLVE_TURN_DURATION,
        );
      }

      return solution;
    } finally {
      solving = false;
    }
  }

  async function importFacelets(facelets) {
    if (solving || scrambling || importing) {
      throw new Error("魔方正在转动，请稍后再导入照片");
    }

    importing = true;

    try {
      await queue;
      const [currentSolution, targetSolution] = await Promise.all([
        requestSolution([...moveHistory]),
        requestFaceletSolution(facelets),
      ]);

      for (const notation of currentSolution) {
        const parsed = parseMove(notation);
        await rotateSlice(
          parsed.axis,
          parsed.layer,
          parsed.angle,
          parsed.notation,
          IMPORT_TURN_DURATION,
        );
      }

      // currentSolution 已经把魔方恢复到初始状态，此时可以安全清空旧记录。
      moveHistory = [];
      const targetMoves = invertMoves(targetSolution);

      for (const notation of targetMoves) {
        const parsed = parseMove(notation);
        await rotateSlice(
          parsed.axis,
          parsed.layer,
          parsed.angle,
          parsed.notation,
          IMPORT_TURN_DURATION,
        );
      }

      return targetMoves;
    } finally {
      importing = false;
    }
  }

  function getSnapshot() {
    return {
      busy,
      scrambling,
      solving,
      importing,
      moveHistory: [...moveHistory],
      cubies: cubies.map((cubie) => ({
        home: cubie.userData.home.toArray(),
        position: cubie.userData.grid.toArray(),
        orientation: cubie.quaternion.toArray(),
      })),
    };
  }

  function projectDirection(point, direction) {
    cube.updateMatrixWorld(true);

    const start = cube.localToWorld(point.clone()).project(camera);
    const end = cube
      .localToWorld(point.clone().add(direction))
      .project(camera);

    return new THREE.Vector2(end.x - start.x, -(end.y - start.y)).normalize();
  }

  function chooseSlice(dragState, endX, endY) {
    const screenDrag = new THREE.Vector2(
      endX - dragState.startX,
      endY - dragState.startY,
    );

    if (screenDrag.length() < DRAG_THRESHOLD) return null;
    screenDrag.normalize();

    const cubie = dragState.sticker.userData.cubie;
    const grid = cubie.userData.grid.clone();
    const normal = dragState.sticker.userData.normal
      .clone()
      .applyQuaternion(cubie.quaternion);
    roundVector(normal);

    const point = grid
      .clone()
      .multiplyScalar(CUBIE_SPACING)
      .add(normal.clone().multiplyScalar(0.55));

    const candidates = [];

    for (const axis of ["x", "y", "z"]) {
      if (Math.abs(normal[axis]) > 0.5) continue;

      const layer = Math.round(grid[axis]);
      if (layer === 0) continue;

      const velocity = AXIS_VECTORS[axis].clone().cross(point).normalize();
      const projected = projectDirection(point, velocity);
      const alignment = screenDrag.dot(projected);

      candidates.push({
        axis,
        layer,
        alignment,
        score: Math.abs(alignment),
      });
    }

    candidates.sort((a, b) => b.score - a.score);
    const best = candidates[0];
    if (!best || best.score < 0.35) return null;

    const angle = Math.sign(best.alignment) * (Math.PI / 2);
    return {
      axis: best.axis,
      layer: best.layer,
      angle,
      notation: moveNameForSlice(best.axis, best.layer, angle),
    };
  }

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  function stickerAtPointer(event) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(pointer, camera);
    return raycaster.intersectObjects(stickerMeshes, false)[0]?.object ?? null;
  }

  function handlePointerDown(event) {
    if (busy || scrambling || solving || importing || event.button !== 0) {
      return;
    }

    const sticker = stickerAtPointer(event);
    if (!sticker) return;

    event.preventDefault();
    event.stopImmediatePropagation();
    controls.enabled = false;

    sticker.material.emissive.setHex(0x242424);
    drag = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      sticker,
    };
  }

  function handlePointerMove(event) {
    if (!drag || drag.pointerId !== event.pointerId) return;
    event.preventDefault();
  }

  function handlePointerUp(event) {
    if (!drag || drag.pointerId !== event.pointerId) return;

    event.preventDefault();
    drag.sticker.material.emissive.setHex(0x000000);

    const selectedSlice = chooseSlice(drag, event.clientX, event.clientY);
    drag = null;
    controls.enabled = true;

    if (selectedSlice) {
      rotateSlice(
        selectedSlice.axis,
        selectedSlice.layer,
        selectedSlice.angle,
        selectedSlice.notation,
      );
    }
  }

  canvas.addEventListener("pointerdown", handlePointerDown, true);
  window.addEventListener("pointermove", handlePointerMove, true);
  window.addEventListener("pointerup", handlePointerUp, true);
  window.addEventListener("pointercancel", handlePointerUp, true);

  function handleKeyboard(event) {
    if (
      event.repeat ||
      scrambling ||
      solving ||
      importing ||
      event.target instanceof HTMLInputElement
    ) {
      return;
    }
    const key = event.key.toUpperCase();
    const moveName = KEY_TO_MOVE[key];
    if (!moveName) return;

    event.preventDefault();
    move(`${moveName}${event.shiftKey ? "'" : ""}`);
  }

  window.addEventListener("keydown", handleKeyboard);

  function resize() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    controls.handleResize();
  }

  function animate() {
    resize();
    controls.update();
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }

  animate();

  return {
    move,
    scramble,
    solve,
    importFacelets,
    getSnapshot,
    onMove(listener) {
      moveListeners.add(listener);
      return () => moveListeners.delete(listener);
    },
  };
}
