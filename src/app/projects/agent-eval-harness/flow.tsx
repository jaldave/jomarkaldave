"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

type Step = { name: string; short: string; text: string; sample: string[] };

export function FlowDiagram({ steps, intro }: { steps: Step[]; intro?: string }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);

  // Autoplay only when the visitor has not asked for reduced motion (assume reduced on the server).
  const reduced = useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => true);
  const playing = !paused && !reduced;

  useEffect(() => {
    if (!playing || hovered) return;
    const t = setInterval(() => setActive((a) => (a + 1) % steps.length), 3600);
    return () => clearInterval(t);
  }, [playing, hovered, steps.length]);

  const progress = (active / (steps.length - 1)) * 100;

  return (
    <div className="card mt-6" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <p className="text-sm text-muted">
        {intro ?? <>One test case, &ldquo;What is 23 * 19?&rdquo;, followed through the system. Click a step, or let it play.</>}
      </p>

      <div className="relative mt-6">
        <div className="absolute left-[8.333%] right-[8.333%] top-5 hidden h-0.5 bg-line sm:block" aria-hidden="true">
          <div className="relative h-full bg-primary transition-[width] duration-700 ease-out" style={{ width: `${progress}%` }}>
            <span className="flow-dot absolute -right-1.5 -top-[5px] h-3 w-3 rounded-full bg-primary" />
          </div>
        </div>
        <ol className="relative grid grid-cols-3 gap-y-5 sm:grid-cols-6">
          {steps.map((s, i) => (
            <li key={s.name} className="flex justify-center">
              <button type="button" onClick={() => { setActive(i); setPaused(true); }}
                aria-current={i === active ? "step" : undefined}
                className="group flex flex-col items-center gap-2 text-center">
                <span className={`flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-bold transition-all duration-300 ${
                  i === active ? "scale-110 border-primary bg-primary text-on-primary"
                    : i < active ? "border-primary bg-surface text-primary" : "border-line bg-surface text-muted group-hover:border-primary"}`}>
                  {i + 1}
                </span>
                <span className={`text-sm font-semibold ${i === active ? "text-fg" : "text-muted"}`}>{s.name}</span>
                <span className="hidden text-xs text-muted sm:block">{s.short}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>

      {/* All panels share one grid cell, so the box is as tall as the longest step and the page below never moves. */}
      <div className="mt-6 grid">
        {steps.map((s, i) => {
          const on = i === active;
          return (
            <div key={s.name} className={`rounded-xl border border-line bg-bg p-5 [grid-area:1/1] ${on ? "flow-panel" : "invisible"}`}
              aria-hidden={!on} aria-live={on ? "polite" : undefined}>
              <p className="text-sm font-semibold text-primary">Step {i + 1} of {steps.length} &middot; {s.name}</p>
              <p className="mt-2 text-muted">{s.text}</p>
              <div className="mt-4 rounded-lg border border-line bg-surface p-4 font-mono text-sm">
                {s.sample.map((line, j) => (
                  <p key={line} className="flow-line" style={{ animationDelay: `${j * 220}ms` }}>
                    <span className="select-none text-primary">&rsaquo; </span>{line}
                  </p>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button type="button" className="btn" onClick={() => setActive((active - 1 + steps.length) % steps.length)}>&larr; Back</button>
        <button type="button" className="btn" onClick={() => setPaused(playing)}>{playing ? "Pause" : "Play"}</button>
        <button type="button" className="btn" onClick={() => { setActive((active + 1) % steps.length); setPaused(true); }}>Next &rarr;</button>
      </div>
    </div>
  );
}
