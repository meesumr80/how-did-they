import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { interpolate, useCurrentFrame } from "remotion";
import * as THREE from "three";

/*
 * A 3D set: a three-tier Roman aqueduct bridge crossing a river valley at golden hour.
 * Original design in the spirit of the Pont du Gard. Flat, warm materials with dark
 * edge lines so it sits with the outlined 2D cast.
 *
 * Units: 1 = about 1 m. The water channel runs along the x axis at y ≈ 29.
 */

export type V3 = [number, number, number];
export type CamMove = { from: { pos: V3; target: V3 }; to: { pos: V3; target: V3 }; dur: number; delay?: number };

const INK = "#2A1C14";
const STONE = "#D9B98A";
const STONE_DARK = "#B8966A";
const DECK = 29; // channel floor height

const ease = (k: number) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

/** Ground height: a river valley across x, hills rising behind. */
const groundH = (x: number, z: number) => {
  const ax = Math.abs(x);
  const k = Math.min(1, Math.max(0, (ax - 18) / 60));
  const valley = 31 * (k * k * (3 - 2 * k));
  const back = Math.max(0, -z - 30) * 0.22;
  const bumps = Math.sin(x * 0.11 + z * 0.07) * 1.6 + Math.sin(x * 0.05 - z * 0.13) * 2.2;
  return valley + back + bumps * Math.min(1, ax / 30 + 0.2);
};

const CameraRig: React.FC<{ move: CamMove }> = ({ move }) => {
  const frame = useCurrentFrame();
  const camera = useThree((s) => s.camera);
  const k = ease(interpolate(frame, [move.delay ?? 0, (move.delay ?? 0) + move.dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const p = lerp3(move.from.pos, move.to.pos, k);
  const tg = lerp3(move.from.target, move.to.target, k);
  camera.position.set(p[0], p[1], p[2]);
  camera.lookAt(tg[0], tg[1], tg[2]);
  camera.updateProjectionMatrix();
  return null;
};

/** One arch bay: a block with a round-headed opening, extruded along z. */
const archGeometry = (w: number, h: number, span: number, depth: number) => {
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2, 0);
  shape.lineTo(w / 2, 0);
  shape.lineTo(w / 2, h);
  shape.lineTo(-w / 2, h);
  shape.lineTo(-w / 2, 0);
  const r = span / 2;
  const spring = h - r - Math.max(0.6, h * 0.12);
  const hole = new THREE.Path();
  hole.moveTo(-r, -0.01);
  hole.lineTo(r, -0.01);
  hole.lineTo(r, spring);
  hole.absarc(0, spring, r, 0, Math.PI, false);
  hole.lineTo(-r, -0.01);
  shape.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
  g.translate(0, 0, -depth / 2);
  return g;
};

const Outlined: React.FC<{ geometry: THREE.BufferGeometry; color: string; position: V3; edges?: boolean }> = ({ geometry, color, position, edges = true }) => {
  const edgeGeo = useMemo(() => new THREE.EdgesGeometry(geometry, 28), [geometry]);
  return (
    <group position={position}>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshStandardMaterial color={color} roughness={0.95} flatShading />
      </mesh>
      {edges ? (
        <lineSegments geometry={edgeGeo}>
          <lineBasicMaterial color={INK} transparent opacity={0.55} />
        </lineSegments>
      ) : null}
    </group>
  );
};

const Bridge: React.FC = () => {
  const tiers = useMemo(
    () => [
      // [bottom, height, bay width, opening, depth, from x, to x]
      { y: -6, h: 18, w: 13, span: 8.6, d: 6, x0: -78, x1: 78 },
      { y: 12, h: 10, w: 13, span: 8.6, d: 5, x0: -91, x1: 91 },
      { y: 22, h: 6, w: 4.33, span: 2.6, d: 3.6, x0: -95, x1: 95 },
    ],
    [],
  );
  const geos = useMemo(() => tiers.map((t) => archGeometry(t.w, t.h, t.span, t.d)), [tiers]);
  const bays = tiers.map((t, ti) => {
    const out: { x: number; ti: number }[] = [];
    for (let x = t.x0 + t.w / 2; x <= t.x1 - t.w / 2 + 0.01; x += t.w) {
      // only build bays that stand above the ground
      if (groundH(x, 0) < t.y + t.h - 1) out.push({ x, ti });
    }
    return out;
  });
  const wall = useMemo(() => new THREE.BoxGeometry(200, 2.6, 0.7), []);
  const floor = useMemo(() => new THREE.BoxGeometry(200, 1, 3.6), []);
  return (
    <group>
      {bays.flat().map((b, i) => (
        <Outlined key={i} geometry={geos[b.ti]} color={b.ti === 1 ? STONE : b.ti === 2 ? "#E2C597" : STONE_DARK} position={[b.x, tiers[b.ti].y, 0]} />
      ))}
      {/* the channel (specus) on top: floor and two side walls */}
      <Outlined geometry={floor} color="#CFAE7E" position={[0, DECK - 0.5, 0]} />
      <Outlined geometry={wall} color="#E6CBA0" position={[0, DECK + 1.3, 1.45]} />
      <Outlined geometry={wall} color="#E6CBA0" position={[0, DECK + 1.3, -1.45]} />
    </group>
  );
};

const Water: React.FC = () => {
  const frame = useCurrentFrame();
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 64;
    const g = c.getContext("2d")!;
    g.fillStyle = "#3E8FB0";
    g.fillRect(0, 0, 512, 64);
    for (let i = 0; i < 70; i++) {
      const x = (i * 97) % 512;
      const y = (i * 37) % 64;
      g.fillStyle = i % 3 === 0 ? "rgba(255,255,255,0.55)" : "rgba(170,225,240,0.5)";
      g.fillRect(x, y, 18 + (i % 5) * 8, 2);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(30, 1);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  tex.offset.x = -frame * 0.012;
  return (
    <mesh position={[0, DECK + 0.25, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[200, 2.2]} />
      <meshStandardMaterial map={tex} roughness={0.25} metalness={0.1} emissive="#1E5A72" emissiveIntensity={0.25} />
    </mesh>
  );
};

const Terrain: React.FC = () => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(520, 420, 180, 140);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position;
    const colors: number[] = [];
    const grass = new THREE.Color("#8A9A52");
    const dry = new THREE.Color("#C9A76A");
    const rock = new THREE.Color("#A88B66");
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const h = groundH(x, z);
      pos.setY(i, h);
      const n = (Math.sin(x * 0.3) + Math.sin(z * 0.27 + x * 0.1)) * 0.25 + 0.5;
      const c = grass.clone().lerp(dry, n * 0.6).lerp(rock, Math.max(0, Math.min(1, (h - 24) / 30)) * 0.5);
      colors.push(c.r, c.g, c.b);
    }
    g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <mesh geometry={geo} receiveShadow>
      <meshStandardMaterial vertexColors roughness={1} flatShading />
    </mesh>
  );
};

const River: React.FC = () => (
  <mesh position={[0, 1.2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
    <planeGeometry args={[30, 420]} />
    <meshStandardMaterial color="#4F93A8" roughness={0.3} metalness={0.05} />
  </mesh>
);

/** Stone pines and cypresses, placed deterministically on the hills. */
const Trees: React.FC = () => {
  const items = useMemo(() => {
    const out: { x: number; z: number; kind: 0 | 1; s: number }[] = [];
    for (let i = 0; i < 90; i++) {
      const x = ((Math.sin(i * 12.9898) * 43758.5453) % 1) * 240;
      const z = ((Math.sin(i * 78.233) * 12345.678) % 1) * 180 - 30;
      if (Math.abs(x) < 26 || (Math.abs(z) < 10 && Math.abs(x) < 110)) continue;
      out.push({ x, z, kind: i % 3 === 0 ? 1 : 0, s: 0.8 + ((i * 7) % 5) * 0.12 });
    }
    return out;
  }, []);
  return (
    <group>
      {items.map((t, i) => {
        const y = groundH(t.x, t.z);
        return t.kind === 0 ? (
          <group key={i} position={[t.x, y, t.z]} scale={t.s}>
            <mesh position={[0, 3, 0]} castShadow>
              <cylinderGeometry args={[0.35, 0.5, 6, 6]} />
              <meshStandardMaterial color="#6B4E34" flatShading />
            </mesh>
            <mesh position={[0, 6.8, 0]} scale={[1, 0.45, 1]} castShadow>
              <sphereGeometry args={[4, 10, 8]} />
              <meshStandardMaterial color="#4E6B3A" flatShading />
            </mesh>
          </group>
        ) : (
          <mesh key={i} position={[t.x, y + 5, t.z]} scale={t.s} castShadow>
            <coneGeometry args={[1.4, 11, 8]} />
            <meshStandardMaterial color="#3E5A34" flatShading />
          </mesh>
        );
      })}
    </group>
  );
};

const Sky: React.FC = () => {
  const scene = useThree((s) => s.scene);
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 4;
    c.height = 256;
    const g = c.getContext("2d")!;
    const grd = g.createLinearGradient(0, 0, 0, 256);
    grd.addColorStop(0, "#6E8FB8");
    grd.addColorStop(0.45, "#F2B47A");
    grd.addColorStop(0.7, "#FFD9A0");
    grd.addColorStop(1, "#F6E2BC");
    g.fillStyle = grd;
    g.fillRect(0, 0, 4, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  scene.background = tex;
  return (
    <mesh position={[-160, 70, -260]}>
      <sphereGeometry args={[14, 24, 16]} />
      <meshBasicMaterial color="#FFF1C8" fog={false} />
    </mesh>
  );
};

export const AqueductSet: React.FC<{ width?: number; height?: number; move: CamMove }> = ({ width = 1920, height = 1080, move }) => (
  <ThreeCanvas width={width} height={height} shadows camera={{ fov: 42, near: 0.1, far: 1200, position: move.from.pos }}>
    <CameraRig move={move} />
    <Sky />
    <fog attach="fog" args={["#F4CFA0", 90, 420]} />
    <hemisphereLight args={["#FFE6C0", "#5A4A3A", 0.9]} />
    <directionalLight
      color="#FFD2A0"
      intensity={2.6}
      position={[-120, 90, 60]}
      castShadow
      shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-140}
      shadow-camera-right={140}
      shadow-camera-top={90}
      shadow-camera-bottom={-90}
      shadow-camera-far={500}
    />
    <ambientLight intensity={0.25} />
    <Terrain />
    <River />
    <Bridge />
    <Water />
    <Trees />
  </ThreeCanvas>
);
