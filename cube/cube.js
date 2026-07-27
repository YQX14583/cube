import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const STICKER_COLORS = {
  top: 0xf4f1df,
  right: 0xd9343d,
  front: 0x1ca55a,
  bottom: 0xf1c72d,
  left: 0xef7c22,
  back: 0x276bd8,
};

function addSticker(cubie, color, position, rotation) {
  const geometry = new RoundedBoxGeometry(0.76, 0.76, 0.018, 3, 0.06);
  const material = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.35,
  });
  const sticker = new THREE.Mesh(geometry, material);

  sticker.position.set(...position);
  sticker.rotation.set(...rotation);
  sticker.castShadow = true;
  cubie.add(sticker);
}

function createCubie(x, y, z) {
  const cubie = new THREE.Group();
  const bodyGeometry = new RoundedBoxGeometry(0.96, 0.96, 0.96, 4, 0.1);
  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: 0x111214,
    roughness: 0.42,
    metalness: 0.04,
  });
  const body = new THREE.Mesh(bodyGeometry, bodyMaterial);

  body.castShadow = true;
  body.receiveShadow = true;
  cubie.add(body);

  if (y === 1) {
    addSticker(cubie, STICKER_COLORS.top, [0, 0.505, 0], [-Math.PI / 2, 0, 0]);
  }
  if (y === -1) {
    addSticker(cubie, STICKER_COLORS.bottom, [0, -0.505, 0], [Math.PI / 2, 0, 0]);
  }
  if (x === 1) {
    addSticker(cubie, STICKER_COLORS.right, [0.505, 0, 0], [0, Math.PI / 2, 0]);
  }
  if (x === -1) {
    addSticker(cubie, STICKER_COLORS.left, [-0.505, 0, 0], [0, -Math.PI / 2, 0]);
  }
  if (z === 1) {
    addSticker(cubie, STICKER_COLORS.front, [0, 0, 0.505], [0, 0, 0]);
  }
  if (z === -1) {
    addSticker(cubie, STICKER_COLORS.back, [0, 0, -0.505], [0, Math.PI, 0]);
  }

  cubie.position.set(x * 1.025, y * 1.025, z * 1.025);
  return cubie;
}

function createCube() {
  const cube = new THREE.Group();

  for (let x = -1; x <= 1; x += 1) {
    for (let y = -1; y <= 1; y += 1) {
      for (let z = -1; z <= 1; z += 1) {
        if (x !== 0 || y !== 0 || z !== 0) {
          cube.add(createCubie(x, y, z));
        }
      }
    }
  }

  cube.rotation.set(0.12, -0.22, 0.03);
  return cube;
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
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  scene.add(new THREE.AmbientLight(0xffffff, 1.5));

  const mainLight = new THREE.DirectionalLight(0xffffff, 3);
  mainLight.position.set(4, 7, 5);
  mainLight.castShadow = true;
  mainLight.shadow.mapSize.set(1024, 1024);
  scene.add(mainLight);

  const cube = createCube();
  scene.add(cube);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 12),
    new THREE.ShadowMaterial({ color: 0x000000, opacity: 0.16 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -2;
  floor.receiveShadow = true;
  scene.add(floor);

  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.minDistance = 6;
  controls.maxDistance = 12;

  function resize() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  function animate() {
    resize();
    controls.update();
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }

  animate();

  return {
    scene,
    cube,
    camera,
    renderer,
  };
}
