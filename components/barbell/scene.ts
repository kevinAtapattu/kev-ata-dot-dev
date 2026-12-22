import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { createModel, disposeTree, LOAD_START, SHAFT_HALF, type PlateSpec } from "./model";

type Shot = { from: [number, number, number]; at: [number, number, number]; fov: number; /** Metres that must fit across the canvas. */ fit?: number; /** Pixels from the canvas bottom to the target. Centred if unset. */ up?: number };
/** `end` is where the camera has moved to once the section has scrolled away. */
type View = { wide: Shot; tall: Shot; end?: { wide: Shot; tall: Shot }; floor: boolean };

const VIEWS = {
  hero: {
    floor: true,
    wide: { from: [2.2, 0.42, 1.02], at: [0.42, 0.13, 0.13], fov: 28 },
    tall: { from: [2.5, 0.5, 1.75], at: [0.76, 0, 0], fov: 28, fit: 0.86, up: 200 },
    end: {
      wide: { from: [2.4, 0.1, 0.3], at: [0.6, 0, 0], fov: 28 },
      tall: { from: [2.7, 0.2, 0.5], at: [0.8, 0, 0], fov: 32 }
    }
  },
  work: {
    floor: false,
    wide: { from: [1.95, 0.24, 0.98], at: [0.8, 0.025, 0], fov: 28, fit: 0.72 },
    tall: { from: [1.95, 0.2, 0.98], at: [0.8, 0, 0], fov: 20, fit: 0.72 }
  },
  lifts: {
    floor: true,
    wide: { from: [1.1, 0.5, 3.5], at: [0.06, 0, 0], fov: 14, fit: 2.45 },
    tall: { from: [2.35, 0.55, 2.7], at: [0.24, 0, 0], fov: 20, fit: 1.72 }
  }
} satisfies Record<string, View>;

export type ViewName = keyof typeof VIEWS;

const GRAVITY = 9.81;
const FLOOR = -0.225;
const PULL_HEIGHT = 0.36;
const PULL_SECONDS = 1.1;
const HOLD_SECONDS = 0.7;

type LoadedPlate = {
  key: string;
  parts: THREE.Group[];
  thickness: number;
  /** 0 is off the end of the bar, 1 is seated. */
  seat: number;
  wait: number;
  leaving: boolean;
};

export function createBarbellScene(
  canvas: HTMLCanvasElement,
  viewName: ViewName,
  { font, still }: { font: string; still: boolean }
) {
  const view: View = VIEWS[viewName];
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.03);
  room.dispose();
  pmrem.dispose();
  scene.environment = environment.texture;

  const key = new THREE.DirectionalLight("#ffffff");
  key.position.set(1.6, 3, 2.2);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 5;
  key.shadow.bias = -0.0003;
  key.shadow.normalBias = 0.004;
  Object.assign(key.shadow.camera, { left: -1.6, right: 1.6, top: 1.2, bottom: -1.2, near: 0.5, far: 7 });
  scene.add(key);

  const floorShadow = new THREE.ShadowMaterial();
  if (view.floor) {
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12).rotateX(-Math.PI / 2), floorShadow);
    floor.position.y = FLOOR;
    floor.receiveShadow = true;
    scene.add(floor);
  }

  const model = createModel(font);
  scene.add(model.root);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 30);

  let plates: LoadedPlate[] = [];
  let scroll = 0;
  let orbit = 0;
  let orbitTarget = 0;
  let height = 0;
  let velocity = 0;
  let bendVelocity = 0;
  let phase: "rest" | "pull" | "hold" | "fall" = "rest";
  let phaseTime = 0;
  let onRest: (() => void) | undefined;

  let frame = 0;
  let last = 0;
  let awakeUntil = 0;
  let visible = false;

  /** Runs the loop for a moment. A settled bar costs no GPU time. */
  function wake(seconds = 1) {
    awakeUntil = Math.max(awakeUntil, performance.now() + seconds * 1000);
    if (visible && !frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  function placeCamera() {
    const pick = (v: { wide: Shot; tall: Shot }) => (camera.aspect < 1 ? v.tall : v.wide);
    const a = pick(view);
    const b = view.end ? pick(view.end) : a;
    const at = new THREE.Vector3(...a.at).lerp(new THREE.Vector3(...b.at), scroll);
    const from = new THREE.Vector3(...a.from).lerp(new THREE.Vector3(...b.from), scroll);
    from.sub(at).applyAxisAngle(THREE.Object3D.DEFAULT_UP, orbit).add(at);
    camera.position.copy(from);
    const fitted = a.fit
      ? THREE.MathUtils.radToDeg(2 * Math.atan(a.fit / 2 / camera.aspect / from.distanceTo(at)))
      : 0;
    camera.fov = Math.max(fitted, THREE.MathUtils.lerp(a.fov, b.fov, scroll));
    const { clientWidth: w, clientHeight: h } = canvas;
    if (a.up) camera.setViewOffset(w, h, 0, a.up - h / 2, w, h);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    camera.lookAt(at);
  }

  function stepLift(dt: number) {
    phaseTime += dt;
    if (phase === "pull") {
      const t = Math.min(1, phaseTime / PULL_SECONDS);
      height = PULL_HEIGHT * t * t * (3 - 2 * t);
      if (t === 1) [phase, phaseTime] = ["hold", 0];
    } else if (phase === "hold" && phaseTime > HOLD_SECONDS) {
      [phase, velocity] = ["fall", 0];
    } else if (phase === "fall") {
      velocity -= GRAVITY * dt;
      height += velocity * dt;
      if (height <= 0) {
        height = 0;
        bendVelocity += velocity * 0.35;
        velocity *= -0.3;
        if (velocity < 0.18) {
          phase = "rest";
          velocity = 0;
          onRest?.();
        }
      }
    }
    // The loaded sleeves hang below the hands, then ring like a spring.
    const sag = phase === "pull" || phase === "hold" ? 0.03 : 0;
    bendVelocity += ((sag - model.bend.value) * 900 - bendVelocity * 7) * dt;
    model.bend.value += bendVelocity * dt;
  }

  /** Plate geometry is cached by the model, so only the lettering is freed. */
  function unload(plate: LoadedPlate) {
    for (const part of plate.parts) {
      part.removeFromParent();
      part.traverse((o) => {
        if (!o.userData.decal) return;
        (o as THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>).material.map?.dispose();
      });
    }
  }

  function stepPlates(dt: number) {
    let edge = LOAD_START - SHAFT_HALF;
    plates = plates.filter((plate) => {
      if (plate.wait > 0) plate.wait -= dt;
      else plate.seat = THREE.MathUtils.damp(plate.seat, plate.leaving ? 0 : 1, 7, dt);
      if (plate.leaving && plate.seat < 0.02) {
        unload(plate);
        return false;
      }
      const x = edge + plate.thickness / 2 + (1 - plate.seat) * 0.75;
      for (const part of plate.parts) {
        part.position.x = x;
        part.rotation.x = (1 - plate.seat) * 2.4;
        part.scale.setScalar(Math.min(1, plate.seat * 5) || 0.001);
      }
      edge += plate.thickness * Math.min(1, plate.seat * 1.5) + 0.0006;
      return true;
    });
    for (const { collar } of model.sides) {
      collar.position.x = THREE.MathUtils.damp(collar.position.x, edge, 12, dt);
    }
  }

  function render() {
    model.root.position.y = height;
    const slope = Math.atan((2 * model.bend.value) / SHAFT_HALF);
    for (const { dir, pivot } of model.sides) {
      pivot.position.y = -model.bend.value;
      pivot.rotation.z = -dir * slope;
    }
    placeCamera();
    renderer.render(scene, camera);
  }

  function tick(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    // Small fixed steps keep the spring stable on slow frames.
    for (let i = 0, n = Math.max(1, Math.ceil(dt / 0.006)); i < n; i++) stepLift(dt / n);
    stepPlates(dt);
    orbit = THREE.MathUtils.damp(orbit, orbitTarget, 6, dt);
    render();
    const busy =
      phase !== "rest" ||
      Math.abs(orbit - orbitTarget) > 0.001 ||
      plates.some((p) => p.leaving || p.seat < 0.999);
    frame = visible && (busy || now < awakeUntil) ? requestAnimationFrame(tick) : 0;
  }

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Draw now: resizing clears the canvas, which would flash.
    render();
  }

  /** At night the room dims and the overhead light takes over. */
  function applyTheme() {
    const night = document.documentElement.dataset.theme === "dark";
    floorShadow.opacity = night ? 0.6 : 0.24;
    scene.environmentIntensity = night ? 0.5 : 0.75;
    key.intensity = night ? 2.9 : 2.6;
    wake(0.2);
  }
  const themeObserver = new MutationObserver(applyTheme);
  themeObserver.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  applyTheme();

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
  });
  visibility.observe(canvas);

  let dragX: number | undefined;
  const onDown = (e: PointerEvent) => {
    dragX = e.clientX;
    canvas.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (dragX === undefined) return;
    orbitTarget = THREE.MathUtils.clamp(orbitTarget - (e.clientX - dragX) * 0.006, -1.1, 0.7);
    dragX = e.clientX;
    wake();
  };
  const onUp = () => {
    dragX = undefined;
    orbitTarget = 0;
    wake();
  };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);

  return {
    /** Loads both sides, inside plate first. Plates that already match stay put. */
    setPlates(specs: PlateSpec[], instant = false) {
      const staying = plates.filter((p) => !p.leaving);
      const keys = specs.map((s) => `${s.lb}-${s.label ?? ""}`);
      let same = 0;
      while (same < keys.length && staying[same]?.key === keys[same]) same++;
      staying.slice(same).forEach((p) => (p.leaving = true));
      specs.slice(same).forEach((spec, i) => {
        const made = model.sides.map(({ spin }) => {
          const plate = model.makePlate(spec);
          spin.add(plate.group);
          return plate;
        });
        plates.push({
          key: keys[same + i],
          parts: made.map((m) => m.group),
          thickness: made[0].thickness,
          seat: instant || still ? 1 : 0,
          wait: i * 0.13,
          leaving: false
        });
      });
      if (still) {
        plates.filter((p) => p.leaving).forEach(unload);
        plates = plates.filter((p) => !p.leaving);
      }
      wake();
    },
    setScroll(progress: number) {
      scroll = still ? 0 : progress;
      wake(0.2);
    },
    /** Lets the bar fall from above. Used once, when the page opens. */
    drop() {
      if (still) return;
      [phase, height, velocity] = ["fall", 0.55, 0];
      wake(2);
    },
    lift(done: () => void) {
      if (phase !== "rest") return;
      onRest = done;
      if (still) return done();
      [phase, phaseTime] = ["pull", 0];
      wake(2);
    },
    dispose() {
      cancelAnimationFrame(frame);
      themeObserver.disconnect();
      resizeObserver.disconnect();
      visibility.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      disposeTree(scene);
      environment.dispose();
      renderer.dispose();
    }
  };
}

export type BarbellScene = ReturnType<typeof createBarbellScene>;
