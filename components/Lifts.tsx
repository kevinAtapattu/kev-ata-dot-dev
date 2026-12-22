"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { lifts } from "../lib/content";
import { describeSide, platesPerSide } from "../lib/plates";
import Barbell from "./barbell/Barbell";

const total = lifts.reduce((sum, lift) => sum + lift.lb, 0);

export default function Lifts() {
  const [lb, setLb] = useState(lifts[0].lb);
  const side = useMemo(() => platesPerSide(lb), [lb]);
  const plates = useMemo(() => side.map((plate) => ({ lb: plate })), [side]);

  return (
    <section className="lifts" id="lifting" aria-labelledby="lifts-title">
      <div className="lifts__intro">
        <div>
          <h2 id="lifts-title">{total.toLocaleString("en-CA")} lb total</h2>
          <p>
            I compete in the CANPL and I&apos;m president of Ravens Powerlifting at Carleton. These are my
            best competition lifts. Pick one to load it. Lately I&apos;ve also been climbing.
          </p>
        </div>
        <Image
          src="/shots/meet.webp"
          alt="Kevin standing over the bar before his third deadlift, 220 kg, at the Central Canadian Championships"
          width={1125}
          height={1600}
          sizes="(max-width: 60rem) 92vw, 28rem"
        />
      </div>
      <Barbell view="lifts" plates={plates} label={`A barbell loaded to ${lb} pounds`} />
      <div className="lifts__controls">
        <div className="lifts__picks">
          {lifts.map((lift) => (
            <button
              key={lift.name}
              type="button"
              aria-pressed={lb === lift.lb}
              onClick={() => setLb(lift.lb)}
            >
              <span>{lift.name}</span>
              <strong>{lift.lb}</strong>
            </button>
          ))}
        </div>
        <label className="lifts__own">
          <span>Or load your own</span>
          <input
            type="range"
            min={45}
            max={700}
            step={5}
            value={lb}
            onChange={(e) => setLb(Number(e.target.value))}
          />
        </label>
        <p className="lifts__load" aria-live="polite">
          <strong>{lb} lb</strong>{" "}
          {side.length ? `45 lb bar, then ${describeSide(side)} on each side` : "Just the bar"}
        </p>
      </div>
    </section>
  );
}
