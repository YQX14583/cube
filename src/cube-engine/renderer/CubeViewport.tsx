"use client";

import { Canvas } from "@react-three/fiber";
import { ContactShadows, OrbitControls, RoundedBox } from "@react-three/drei";
import { Suspense, useMemo } from "react";
import type { Vector3Tuple } from "three";

type CubiePosition = [number, number, number];
type EulerTuple = [number, number, number];

const STICKER_COLORS = {
  U: "#f3f1df",
  R: "#d92f38",
  F: "#1ca55a",
  D: "#f1c72d",
  L: "#ef7c22",
  B: "#2469d8",
} as const;

const stickerFaces: Array<{
  face: keyof typeof STICKER_COLORS;
  isVisible: (position: CubiePosition) => boolean;
  position: Vector3Tuple;
  rotation: EulerTuple;
}> = [
  {
    face: "U",
    isVisible: ([, y]) => y === 1,
    position: [0, 0.505, 0],
    rotation: [-Math.PI / 2, 0, 0],
  },
  {
    face: "D",
    isVisible: ([, y]) => y === -1,
    position: [0, -0.505, 0],
    rotation: [Math.PI / 2, 0, 0],
  },
  {
    face: "R",
    isVisible: ([x]) => x === 1,
    position: [0.505, 0, 0],
    rotation: [0, Math.PI / 2, 0],
  },
  {
    face: "L",
    isVisible: ([x]) => x === -1,
    position: [-0.505, 0, 0],
    rotation: [0, -Math.PI / 2, 0],
  },
  {
    face: "F",
    isVisible: ([, , z]) => z === 1,
    position: [0, 0, 0.505],
    rotation: [0, 0, 0],
  },
  {
    face: "B",
    isVisible: ([, , z]) => z === -1,
    position: [0, 0, -0.505],
    rotation: [0, Math.PI, 0],
  },
];

function Sticker({
  color,
  position,
  rotation,
}: {
  color: string;
  position: Vector3Tuple;
  rotation: EulerTuple;
}) {
  return (
    <RoundedBox
      args={[0.78, 0.78, 0.018]}
      radius={0.075}
      smoothness={4}
      position={position}
      rotation={rotation}
      castShadow
    >
      <meshStandardMaterial
        color={color}
        roughness={0.34}
        metalness={0.02}
      />
    </RoundedBox>
  );
}

function Cubie({ position }: { position: CubiePosition }) {
  return (
    <group position={position.map((value) => value * 1.025) as Vector3Tuple}>
      <RoundedBox
        args={[0.96, 0.96, 0.96]}
        radius={0.105}
        smoothness={5}
        castShadow
        receiveShadow
      >
        <meshPhysicalMaterial
          color="#111214"
          roughness={0.42}
          metalness={0.04}
          clearcoat={0.22}
          clearcoatRoughness={0.48}
        />
      </RoundedBox>
      {stickerFaces
        .filter(({ isVisible }) => isVisible(position))
        .map(({ face, position: stickerPosition, rotation }) => (
          <Sticker
            key={face}
            color={STICKER_COLORS[face]}
            position={stickerPosition}
            rotation={rotation}
          />
        ))}
    </group>
  );
}

function CubeModel() {
  const cubies = useMemo(() => {
    const positions: CubiePosition[] = [];
    for (let x = -1; x <= 1; x += 1) {
      for (let y = -1; y <= 1; y += 1) {
        for (let z = -1; z <= 1; z += 1) {
          if (x !== 0 || y !== 0 || z !== 0) positions.push([x, y, z]);
        }
      }
    }
    return positions;
  }, []);

  return (
    <group rotation={[0.14, -0.22, 0.04]}>
      {cubies.map((position) => (
        <Cubie key={position.join(",")} position={position} />
      ))}
    </group>
  );
}

export function CubeViewport() {
  return (
    <div className="cube-viewport" aria-label="可拖动观察的三维魔方">
      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{ position: [5.8, 4.6, 7.2], fov: 35 }}
        gl={{ antialias: true, alpha: true }}
      >
        <color attach="background" args={["#dbe0dc"]} />
        <fog attach="fog" args={["#dbe0dc", 10, 18]} />
        <ambientLight intensity={1.35} />
        <hemisphereLight args={["#f9fbff", "#788078", 1.2]} />
        <directionalLight
          position={[4, 7, 5]}
          intensity={3.2}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0004}
        />
        <pointLight position={[-5, 2, -2]} intensity={20} color="#c5dbff" />
        <Suspense fallback={null}>
          <CubeModel />
          <ContactShadows
            position={[0, -2.05, 0]}
            opacity={0.32}
            scale={9}
            blur={2.8}
            far={4.5}
            resolution={512}
            color="#37403a"
          />
        </Suspense>
        <OrbitControls
          makeDefault
          enablePan={false}
          minDistance={6.2}
          maxDistance={12}
          minPolarAngle={0.35}
          maxPolarAngle={Math.PI - 0.35}
          rotateSpeed={0.72}
          zoomSpeed={0.75}
        />
      </Canvas>
      <div className="viewport-hint" aria-hidden="true">
        <span className="mouse-mark">↖</span>
        拖动观察 · 滚轮缩放
      </div>
    </div>
  );
}
