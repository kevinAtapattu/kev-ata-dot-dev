import * as THREE from "three";
import { PLATES, type PlateLb } from "../../lib/plates";

/** Real bar dimensions, in metres. The bar lies along the x axis. */
export const SHAFT_HALF = 0.655;
export const LOAD_START = 0.685;
const SLEEVE_END = 1.1;

export type PlateSpec = { lb: PlateLb; label?: string };

/** Lathe outline with tight bevels, so flat faces keep flat shading. */
function outline(corners: [number, number][], bevel = 0.0012) {
  const points: THREE.Vector2[] = [];
  corners.forEach(([r, y], i) => {
    const here = new THREE.Vector2(r, y);
    if (i === 0 || i === corners.length - 1) return points.push(here);
    const toward = (c: [number, number], d: number) => {
      const there = new THREE.Vector2(...c);
      return here.clone().lerp(there, Math.min(0.4, d / here.distanceTo(there)));
    };
    points.push(
      toward(corners[i - 1], bevel * 2),
      toward(corners[i - 1], bevel),
      toward(corners[i + 1], bevel),
      toward(corners[i + 1], bevel * 2)
    );
  });
  return points;
}

function lathe(corners: [number, number][], segments = 96) {
  return new THREE.LatheGeometry(outline(corners), segments).rotateZ(-Math.PI / 2);
}

function plateGeometry(radius: number, thickness: number) {
  const h = thickness / 2;
  const dish = h * 0.55;
  const half: [number, number][] = [
    [0.034, h],
    [0.052, h],
    [0.058, dish],
    [radius * 0.84, dish],
    [radius * 0.87, h],
    [radius - 0.004, h],
    [radius, h - 0.004]
  ];
  const mirrored = half.map(([r, y]): [number, number] => [r, -y]).reverse();
  // Bottom to top gives outward-facing normals.
  return lathe([...[...mirrored].reverse(), ...[...half].reverse()], 128);
}

function arcText(
  ctx: CanvasRenderingContext2D,
  text: string,
  radius: number,
  bottom: boolean
) {
  const gap = radius * 0.035;
  const widths = [...text].map((c) => ctx.measureText(c).width + gap);
  const total = widths.reduce((a, b) => a + b, 0) / radius;
  let angle = -total / 2;
  [...text].forEach((char, i) => {
    const step = widths[i] / radius;
    ctx.save();
    ctx.rotate(bottom ? -(angle + step / 2) : angle + step / 2);
    ctx.fillText(char, 0, bottom ? radius : -radius);
    ctx.restore();
    angle += step;
  });
}

function letteringTexture(spec: PlateSpec, ink: string, font: string) {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.translate(size / 2, size / 2);
  ctx.fillStyle = ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fontStretch = "expanded";
  const label = (spec.label ?? "Atapattu").toUpperCase();
  ctx.font = `900 ${label.length > 6 ? 118 : 150}px ${font}`;
  arcText(ctx, label, size * 0.335, false);
  ctx.font = `900 118px ${font}`;
  arcText(ctx, `${spec.lb} LB`, size * 0.335, true);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** Diamond knurling, used as a bump map. */
function knurlTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 32;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, 32, 32);
  ctx.strokeStyle = "#000";
  ctx.lineWidth = 7;
  ctx.beginPath();
  for (const o of [-32, 0, 32]) {
    ctx.moveTo(o, 0);
    ctx.lineTo(o + 32, 32);
    ctx.moveTo(o + 32, 0);
    ctx.lineTo(o, 32);
  }
  ctx.stroke();
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  return texture;
}

export function createModel(font: string) {
  const root = new THREE.Group();
  const bend = { value: 0 };

  const steel = new THREE.MeshStandardMaterial({ color: "#c9ced3", metalness: 1, roughness: 0.24 });
  const shaftSteel = steel.clone();
  shaftSteel.roughness = 0.32;
  const knurled = shaftSteel.clone();
  knurled.color.set("#a4abb2");
  knurled.roughness = 0.45;
  knurled.bumpMap = knurlTexture();
  knurled.bumpScale = 1.6;
  for (const material of [shaftSteel, knurled]) {
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uBend = bend;
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nuniform float uBend;")
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>\ntransformed.y -= uBend * position.x * position.x / ${(SHAFT_HALF ** 2).toFixed(4)};`
        );
    };
  }

  const shaftPart = (from: number, to: number, material: THREE.MeshStandardMaterial, r = 0.0145) => {
    const length = to - from;
    const geometry = new THREE.CylinderGeometry(r, r, length, 32, Math.ceil(length * 40), true)
      .rotateZ(-Math.PI / 2)
      .translate((from + to) / 2, 0, 0);
    if (material === knurled) {
      const uv = geometry.attributes.uv;
      for (let i = 0; i < uv.count; i++) {
        uv.setXY(i, uv.getX(i) * 30, uv.getY(i) * length * 330);
      }
    }
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    root.add(mesh);
  };
  shaftPart(-0.06, 0.06, knurled);
  for (const s of [-1, 1]) {
    const part = (a: number, b: number, m: THREE.MeshStandardMaterial, r?: number) =>
      shaftPart(Math.min(a * s, b * s), Math.max(a * s, b * s), m, r);
    part(0.06, 0.2, shaftSteel, 0.0142);
    part(0.2, 0.402, knurled);
    part(0.402, 0.408, shaftSteel, 0.0142); // 81 cm grip ring
    part(0.408, 0.63, knurled);
    part(0.63, SHAFT_HALF, shaftSteel, 0.0142);
  }

  const collarSteel = new THREE.MeshStandardMaterial({ color: "#8d959c", metalness: 1, roughness: 0.3 });
  const sleeveGeometry = lathe([
    [0.0145, 0],
    [0.037, 0],
    [0.037, 0.03],
    [0.0249, 0.03],
    [0.0249, SLEEVE_END - SHAFT_HALF - 0.003],
    [0.022, SLEEVE_END - SHAFT_HALF],
    [0.016, SLEEVE_END - SHAFT_HALF],
    [0.015, SLEEVE_END - SHAFT_HALF - 0.003],
    [0, SLEEVE_END - SHAFT_HALF - 0.003]
  ], 64);
  const collarGeometry = lathe([
    [0.0255, 0],
    [0.05, 0],
    [0.05, 0.018],
    [0.04, 0.02],
    [0.04, 0.05],
    [0.0255, 0.05]
  ], 64);
  const leverGeometry = new THREE.CapsuleGeometry(0.0055, 0.045, 6, 16).translate(0.035, 0.058, 0);

  /** Each side pivots where the shaft ends, so it tilts as the bar bends. */
  const sides = [-1, 1].map((dir) => {
    const pivot = new THREE.Group();
    const spin = new THREE.Group();
    const collar = new THREE.Group();
    const sleeve = new THREE.Mesh(sleeveGeometry, steel);
    collar.add(new THREE.Mesh(collarGeometry, collarSteel), new THREE.Mesh(leverGeometry, steel));
    // Mirror by turning around, which keeps the lettering readable.
    spin.rotation.y = dir === 1 ? 0 : Math.PI;
    spin.add(sleeve, collar);
    spin.traverse((o) => (o.castShadow = o.receiveShadow = true));
    pivot.add(spin);
    pivot.position.x = dir * SHAFT_HALF;
    root.add(pivot);
    return { dir, pivot, spin, collar };
  });

  const geometries = new Map<PlateLb, THREE.BufferGeometry>();
  const hubGeometry = (thickness: number) =>
    lathe([
      [0.0258, -thickness / 2],
      [0.0345, -thickness / 2 - 0.0006],
      [0.0345, thickness / 2 + 0.0006],
      [0.0258, thickness / 2 + 0.0006],
      [0.0258, -thickness / 2]
    ], 48);

  function makePlate(spec: PlateSpec) {
    const { color, radius, thickness } = PLATES.find((p) => p.lb === spec.lb)!;
    if (!geometries.has(spec.lb)) geometries.set(spec.lb, plateGeometry(radius, thickness));
    const plate = new THREE.Group();
    const paint = new THREE.MeshPhysicalMaterial({
      color,
      roughness: 0.46,
      clearcoat: 0.5,
      clearcoatRoughness: 0.32
    });
    plate.add(new THREE.Mesh(geometries.get(spec.lb), paint), new THREE.Mesh(hubGeometry(thickness), steel));

    const ink = spec.lb === 35 || spec.lb === 10 || spec.lb === 2.5 ? "#15181b" : "#ffffff";
    const lettering = new THREE.MeshStandardMaterial({
      map: letteringTexture(spec, ink, font),
      transparent: true,
      roughness: 0.5,
      polygonOffset: true,
      polygonOffsetFactor: -2
    });
    for (const face of [-1, 1]) {
      const decal = new THREE.Mesh(new THREE.CircleGeometry(radius * 0.99, 64), lettering);
      decal.rotation.y = (face * Math.PI) / 2;
      decal.position.x = face * ((thickness / 2) * 0.55 + 0.0004);
      decal.userData.decal = true;
      plate.add(decal);
    }
    plate.traverse((o) => {
      o.castShadow = !o.userData.decal;
      o.receiveShadow = true;
    });
    return { group: plate, thickness };
  }

  return { root, sides, bend, makePlate };
}

/** Frees everything under a group. Shared resources are safe to dispose twice. */
export function disposeTree(root: THREE.Object3D) {
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    o.geometry.dispose();
    const material = o.material as THREE.MeshStandardMaterial;
    material.map?.dispose();
    material.bumpMap?.dispose();
    material.dispose();
  });
}
