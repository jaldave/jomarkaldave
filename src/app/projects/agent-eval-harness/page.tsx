import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { evalHarness as p } from "@/content/agent-eval-harness";
import { person } from "@/content/portfolio";
import { FlowDiagram } from "./flow";

export const metadata: Metadata = {
  title: `${p.name} | ${person.name}`,
  description: p.summary,
  openGraph: { title: p.name, description: p.summary, type: "article" },
};

const h2 = "font-display reveal mt-20 text-3xl font-bold";
const card = "reveal card";

const MODELS = ["llama3:8b", "gemma4"] as const;
const tone = (model: string) => (model === MODELS[0] ? "var(--model-a)" : "var(--model-b)");

function Legend() {
  return (
    <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
      {MODELS.map((m) => (
        <span key={m} className="inline-flex items-center gap-2 font-medium">
          <span className="h-3 w-3 rounded-sm" style={{ background: tone(m) }} />{m}
        </span>
      ))}
    </p>
  );
}

type Round = (typeof p.history)[number];

function ProgressChart({ rounds }: { rounds: Round[] }) {
  const W = 640, H = 300, L = 48, R = 28, T = 36, B = 64;
  const x = (i: number) => L + 40 + (i * (W - L - R - 80)) / (rounds.length - 1);
  const y = (pct: number) => T + ((100 - pct) * (H - T - B)) / 100;
  const pct = (r: Round, m: number) => Math.round((r.runs[m].passed / r.runs[m].total) * 100);
  const summary = rounds.map((r) => `${r.suite}: ${r.runs.map((u) => `${u.model} ${u.passed} of ${u.total}`).join(", ")}`).join("; ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Pass rate by round. ${summary}`} className="mt-4 h-auto w-full">
      {[0, 25, 50, 75, 100].map((g) => (
        <g key={g}>
          <line x1={L} x2={W - R} y1={y(g)} y2={y(g)} stroke="var(--border)" />
          <text x={L - 10} y={y(g) + 4} textAnchor="end" fontSize="12" fill="var(--muted)">{g}%</text>
        </g>
      ))}
      {[0, 1].map((m) => (
        <polyline key={m} fill="none" stroke={tone(MODELS[m])} strokeWidth="3" strokeLinejoin="round"
          points={rounds.map((r, i) => `${x(i)},${y(pct(r, m))}`).join(" ")} />
      ))}
      {rounds.map((r, i) => {
        const [a, b] = [pct(r, 0), pct(r, 1)];
        const same = a === b;
        return (
          <g key={r.suite}>
            {[a, b].map((v, m) => <circle key={m} cx={x(i)} cy={y(v)} r="6" fill={tone(MODELS[m])} stroke="var(--surface)" strokeWidth="2" />)}
            <text x={x(i)} y={y(Math.max(a, b)) - 14} textAnchor="middle" fontSize="13" fontWeight="600" fill="var(--fg)">{Math.max(a, b)}%</text>
            {!same && (
              <text x={x(i)} y={y(Math.min(a, b)) + 24} textAnchor="middle" fontSize="13" fontWeight="600" fill="var(--fg)">{Math.min(a, b)}%</text>
            )}
            <text x={x(i)} y={H - 34} textAnchor="middle" fontSize="13" fontWeight="600" fill="var(--fg)">{r.suite}</text>
            <text x={x(i)} y={H - 16} textAnchor="middle" fontSize="12" fill="var(--muted)">{r.cases} cases</text>
          </g>
        );
      })}
    </svg>
  );
}

function CaseGrid() {
  return (
    <div className={`${card} mt-4 space-y-6`}>
      {p.hardCases.map((c) => (
        <div key={c.name}>
          <h3 className="font-semibold">{c.name} <span className="font-normal text-muted">({c.cases.length} cases)</span></h3>
          <div className="mt-2 space-y-1.5">
            {MODELS.map((m, mi) => {
              const passed = c.cases.filter((k) => (mi === 0 ? k.a : k.b)).length;
              return (
                <div key={m} className="flex items-center gap-3">
                  <span className="w-24 shrink-0 text-sm font-medium" style={{ color: tone(m) }}>{m}</span>
                  <div className="flex flex-wrap gap-1.5">
                    {c.cases.map((k) => {
                      const ok = mi === 0 ? k.a : k.b;
                      return (
                        <span key={k.id} title={`${k.id}: ${ok ? "passed" : "failed"}`} role="img"
                          aria-label={`${k.id}: ${ok ? "passed" : "failed"}`}
                          className="h-5 w-5 rounded-md"
                          style={{ background: ok ? "var(--ok)" : "transparent", border: ok ? "none" : "2px solid var(--bad)" }} />
                      );
                    })}
                  </div>
                  <span className="ml-auto text-sm tabular-nums text-muted">{passed}/{c.cases.length}</span>
                </div>
              );
            })}
          </div>
        </div>
      ))}
      <div className="border-t border-line pt-4">
        <p className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted">
          <span className="inline-flex items-center gap-2"><span className="h-4 w-4 rounded-md" style={{ background: "var(--ok)" }} /> passed</span>
          <span className="inline-flex items-center gap-2"><span className="h-4 w-4 rounded-md" style={{ border: "2px solid var(--bad)" }} /> failed</span>
          <span>One square per test case. Hover for the case name.</span>
        </p>
        {MODELS.map((m, mi) => {
          const missed = p.hardCases.flatMap((c) => c.cases.filter((k) => !(mi === 0 ? k.a : k.b)).map((k) => k.id));
          return (
            <p key={m} className="mt-3 text-sm">
              <span className="font-semibold" style={{ color: tone(m) }}>{m}</span>
              <span className="text-muted"> missed {missed.length}: </span>
              <span className="text-muted">{missed.join(", ")}</span>
            </p>
          );
        })}
      </div>
    </div>
  );
}

export default function AgentEvalHarness() {
  return (
    <main className="mx-auto max-w-4xl px-5 py-12 sm:px-8 sm:py-20">
      <Link href="/" className="btn">&larr; {person.name}</Link>

      <header className="rise mt-10">
        <p className="text-sm font-semibold text-primary">{p.kind}</p>
        <h1 className="font-display mt-2 text-4xl font-bold leading-tight sm:text-6xl">{p.name}</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{p.summary}</p>
        <p className="mt-4 max-w-2xl border-l-2 border-primary pl-4 text-lg font-semibold">{p.headline}</p>
        <ul className="mt-5 flex flex-wrap gap-2">
          {p.stack.map((s) => (
            <li key={s} className="chip">{s}</li>
          ))}
        </ul>
        <nav className="mt-6 flex flex-wrap gap-3">
          <a className="btn btn-primary" href={p.repoUrl} rel="noopener">Source on GitHub &rarr;</a>
          <a className="btn" href={p.findingsUrl} rel="noopener">Full findings log</a>
        </nav>
      </header>

      <h2 className={h2}>The problem</h2>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{p.problem}</p>

      <h2 className={h2}>How it works</h2>
      <FlowDiagram steps={p.flow} />

      <h2 className={h2}>Run history</h2>
      <p className="mt-4 max-w-2xl text-muted">
        Pass rate for each model across three rounds of tests, each harder to judge than the last. A point at 100% means the model passed every case in that round.
      </p>
      <Legend />
      <div className={`${card} mt-4`}>
        <ProgressChart rounds={p.history} />
        <p className="mt-2 text-muted">
          Both models reach the ceiling on the 25-case benchmark, so it cannot rank them. Only the hard suite pulls them apart, by 38 points.
          The 80% on the smoke suite is one missed case out of five, so treat that pair as indicative: the two models were judged by different judges.
        </p>
      </div>
      <ol className="mt-6 space-y-4 border-l border-line pl-6 sm:pl-8">
        {p.history.map((h) => (
          <li key={h.title} className="relative">
            <span className="absolute -left-[2.15rem] top-1.5 h-3 w-3 rounded-full bg-primary sm:-left-[2.65rem]" />
            <p className="text-sm text-muted">{h.date} &middot; {h.cases} test cases</p>
            <h3 className="font-display font-bold">{h.title}</h3>
            <p className="mt-1 text-muted">{h.note}</p>
          </li>
        ))}
      </ol>

      <h2 className={h2}>The hard suite</h2>
      <p className="mt-4 max-w-2xl text-muted">{p.hard.intro}</p>
      <CaseGrid />
      <ul className="mt-6 list-disc space-y-2 pl-5 text-muted marker:text-primary">
        {p.hard.takeaways.map((t) => <li key={t}>{t}</li>)}
      </ul>

      <h2 className={h2}>Where this applies</h2>
      <div className="mt-6 space-y-4">
        {p.uses.map((u) => (
          <article key={u.title} className={card}>
            <h3 className="font-display text-lg font-bold">{u.title}</h3>
            <p className="mt-2 text-muted">{u.text}</p>
          </article>
        ))}
      </div>

      <h2 className={h2}>Charts from the runs</h2>
      <p className="mt-4 max-w-2xl text-muted">{p.results.intro}</p>
      <div className="mt-6 space-y-8">
        {p.results.charts.map((c) => (
          <figure key={c.src} className={card}>
            <Image src={c.src} alt={c.alt} width={1600} height={960} sizes="(min-width: 896px) 832px, 100vw"
              className="h-auto w-full rounded-lg bg-white p-2" />
            <figcaption className="mt-4">
              <p className="font-display text-lg font-bold">{c.title}</p>
              <p className="mt-1 text-muted">{c.text}</p>
            </figcaption>
          </figure>
        ))}
      </div>

      <h2 className={h2}>Design decisions</h2>
      <div className="mt-6 space-y-4">
        {p.decisions.map((d) => (
          <article key={d.title} className={card}>
            <h3 className="font-display text-lg font-bold">{d.title}</h3>
            <p className="mt-2 text-muted">{d.text}</p>
          </article>
        ))}
      </div>

      <h2 className={h2}>What I found</h2>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-muted marker:text-primary">
        {p.findings.map((f) => <li key={f}>{f}</li>)}
      </ul>

      <h2 className={h2}>What is next</h2>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-muted marker:text-primary">
        {p.next.map((n) => <li key={n}>{n}</li>)}
      </ul>
      <p className="mt-6 text-sm text-muted">
        Judge calibration and repeated runs are next, and each round of results is added to the run history above.
      </p>
    </main>
  );
}
