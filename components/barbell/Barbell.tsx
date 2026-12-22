"use client";

import { useEffect, useRef, useState } from "react";
import type { PlateSpec } from "./model";
import type { BarbellScene, ViewName } from "./scene";

type Props = {
  view: ViewName;
  plates: PlateSpec[];
  /** Seat the first set of plates without sliding them on. */
  preloaded?: boolean;
  label: string;
  onReady?: (scene: BarbellScene) => void;
};

export default function Barbell({ view, plates, preloaded = false, label, onReady }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const latest = useRef({ plates, onReady });
  latest.current = { plates, onReady };
  const [scene, setScene] = useState<BarbellScene>();

  useEffect(() => {
    const canvas = canvasRef.current!;
    let created: BarbellScene | undefined;
    let cancelled = false;

    async function start() {
      const font = getComputedStyle(document.body).fontFamily;
      const [{ createBarbellScene }] = await Promise.all([
        import("./scene"),
        document.fonts.load(`900 100px ${font}`)
      ]);
      if (cancelled) return;
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      try {
        created = createBarbellScene(canvas, view, { font, still });
      } catch {
        return; // No WebGL. The page reads fine without the model.
      }
      created.setPlates(latest.current.plates, preloaded);
      latest.current.onReady?.(created);
      setScene(created);
    }

    // Wait until the model is about a screen away before building it.
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        start();
      },
      { rootMargin: "100%" }
    );
    near.observe(canvas);

    return () => {
      cancelled = true;
      near.disconnect();
      created?.dispose();
      setScene(undefined);
    };
  }, [view, preloaded]);

  useEffect(() => scene?.setPlates(plates), [scene, plates]);

  return (
    <canvas
      ref={canvasRef}
      className="barbell"
      data-ready={scene ? "" : undefined}
      role="img"
      aria-label={label}
    />
  );
}
