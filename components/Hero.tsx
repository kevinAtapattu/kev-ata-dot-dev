"use client";

import { useEffect, useRef, useState } from "react";
import { links } from "../lib/content";
import Barbell from "./barbell/Barbell";
import type { BarbellScene } from "./barbell/scene";
import type { PlateSpec } from "./barbell/model";

const PLATES: PlateSpec[] = [{ lb: 55 }, { lb: 45 }, { lb: 35 }, { lb: 25 }];

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const [scene, setScene] = useState<BarbellScene>();
  const [lifting, setLifting] = useState(false);

  useEffect(() => {
    if (!scene) return;
    scene.drop();
    const onScroll = () => {
      const height = sectionRef.current?.offsetHeight ?? 1;
      if (window.scrollY <= height) scene.setScroll(window.scrollY / height);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [scene]);

  return (
    <section ref={sectionRef} className="hero" id="top">
      <Barbell
        view="hero"
        plates={PLATES}
        preloaded
        label="A loaded competition barbell"
        onReady={setScene}
      />
      <div className="hero__copy">
        <h1>
          Kevin <span>Atapattu</span>
        </h1>
        <p>
          I&apos;m a software engineering intern at IBM and the founding engineer at Musaic. I also run
          Carleton&apos;s powerlifting club. I graduate in 2027.
        </p>
        <div className="actions">
          <a className="button" href={links.resume} target="_blank" rel="noopener noreferrer">
            Read my resume
          </a>
          <a className="button button--line" href={`mailto:${links.email}`}>
            Email me
          </a>
        </div>
      </div>
      {scene && (
        <button
          type="button"
          className="hero__lift"
          disabled={lifting}
          onClick={() => {
            setLifting(true);
            scene.lift(() => setLifting(false));
          }}
        >
          Lift the bar
        </button>
      )}
    </section>
  );
}
