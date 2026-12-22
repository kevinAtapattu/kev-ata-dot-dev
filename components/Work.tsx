"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { jobs } from "../lib/content";
import Barbell from "./barbell/Barbell";

export default function Work() {
  const listRef = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const plates = useMemo(
    () => jobs.slice(0, active + 1).map((job) => ({ lb: job.plate, label: job.org })),
    [active]
  );

  useEffect(() => {
    // The job crossing this line is the one whose plate goes on.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.index));
        }
      },
      { rootMargin: "-62% 0px -37% 0px" }
    );
    for (const item of listRef.current!.children) observer.observe(item);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="work" id="work" aria-labelledby="work-title">
      <div className="work__bar">
        <h2 id="work-title">Experience</h2>
        <Barbell
          view="work"
          plates={plates}
          label={`A bar loaded with a plate for ${jobs
            .slice(0, active + 1)
            .map((j) => j.org)
            .join(", ")}`}
        />
      </div>
      <ol ref={listRef} className="work__jobs">
        {jobs.map((job, i) => (
          <li key={job.org} data-index={i} className={`job job--${job.plate}`}>
            <h3>{job.org}</h3>
            <p className="job__role">{job.role}</p>
            <p>
              {job.dates}
              {job.place && `, ${job.place}`}
            </p>
            <ul>
              {job.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <p className="job__stack">{job.stack}</p>
            {job.link && (
              <a href={job.link.href} target="_blank" rel="noopener noreferrer">
                {job.link.text}
              </a>
            )}
            {job.shots && (
              <div className="job__shots">
                {job.shots.map((shot) => (
                  <Image key={shot.src} {...shot} alt={shot.alt} sizes="14rem" />
                ))}
              </div>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
