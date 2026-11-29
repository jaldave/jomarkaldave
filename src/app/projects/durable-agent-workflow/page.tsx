import type { Metadata } from "next";
import Link from "next/link";
import { durableWorkflow as p } from "@/content/durable-agent-workflow";
import { person } from "@/content/portfolio";
import { FlowDiagram } from "../agent-eval-harness/flow";

export const metadata: Metadata = {
  title: `${p.name} | ${person.name}`,
  description: p.summary,
  openGraph: { title: p.name, description: p.summary, type: "article" },
};

const h2 = "font-display reveal mt-20 text-3xl font-bold";
const card = "reveal card";

const STATE = {
  kept: { label: "ran once, never repeated", color: "var(--ok)" },
  redone: { label: "in flight at the crash, ran again", color: "var(--bad)" },
  new: { label: "first run on the new worker", color: "var(--primary)" },
} as const;

function CrashTable() {
  const c = p.crash;
  return (
    <div className={`${card} mt-4`}>
      <ul className="grid gap-3 sm:grid-cols-2">
        {c.workers.map((w) => (
          <li key={w.id} className="rounded-xl border border-line bg-bg p-4">
            <p className="font-semibold">Worker {w.id} <span className="font-normal text-muted">(pid {w.pid})</span></p>
            <p className="mt-1 text-sm text-muted">{w.note}</p>
          </li>
        ))}
      </ul>
      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[30rem] text-left text-sm">
          <caption className="sr-only">Calls started and finished per step in the crash demo</caption>
          <thead className="text-muted">
            <tr>
              <th className="py-2 pr-4 font-medium">Step</th>
              <th className="py-2 pr-4 font-medium">Started</th>
              <th className="py-2 pr-4 font-medium">Finished</th>
              <th className="py-2 pr-4 font-medium">Ran on</th>
              <th className="py-2 font-medium">What happened</th>
            </tr>
          </thead>
          <tbody className="font-mono">
            {c.steps.map((s) => (
              <tr key={s.name} className="border-t border-line">
                <td className="py-2 pr-4">{s.name}</td>
                <td className="py-2 pr-4 tabular-nums">{s.started}</td>
                <td className="py-2 pr-4 tabular-nums">{s.finished}</td>
                <td className="py-2 pr-4">{s.ranOn.split(",").join(" then ")}</td>
                <td className="py-2 font-sans">
                  <span className="inline-flex items-center gap-2">
                    <span className="h-3 w-3 rounded-sm" style={{ background: STATE[s.state].color }} />
                    {STATE[s.state].label}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 border-t border-line pt-4 text-muted">{c.result}</p>
    </div>
  );
}

export default function DurableAgentWorkflow() {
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
          <a className="btn" href={p.adrUrl} rel="noopener">Design decisions (ADRs)</a>
        </nav>
      </header>

      <h2 className={h2}>The problem</h2>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{p.problem}</p>

      <h2 className={h2}>How it works</h2>
      <FlowDiagram steps={p.flow} intro="One task followed through the pipeline. Click a step, or let it play." />

      <h2 className={h2}>The crash demo</h2>
      <p className="mt-4 max-w-2xl text-muted">
        <code>pnpm demo:crash</code> starts a dev server and runs the pipeline. It sends <code>SIGKILL</code> to the worker while the three workers are mid-call, starts a fresh worker, and approves. It then reads a log of every LLM call. This is a real run.
      </p>
      <video className="reveal mt-6 w-full rounded-xl border border-line" controls muted loop playsInline preload="metadata"
        aria-label="Terminal recording of pnpm demo:crash: the worker is killed mid-run, a new worker resumes, and no finished step runs again.">
        <source src="/projects/durable-agent-workflow/crash-demo.mp4" type="video/mp4" />
      </video>
      <CrashTable />
      <p className="mt-4 max-w-2xl text-muted">
        The plan had finished on worker A, so worker B reused it from the history. The three workers had started but not finished, so they ran again on B. Nothing that had finished was repeated, which is the point: every call costs money.
      </p>

      <h2 className={h2}>Design decisions</h2>
      <div className="mt-6 space-y-4">
        {p.decisions.map((d) => (
          <article key={d.title} className={card}>
            <h3 className="font-display text-lg font-bold">{d.title}</h3>
            <p className="mt-2 text-muted">{d.text}</p>
          </article>
        ))}
      </div>

      <h2 className={h2}>Where this applies</h2>
      <div className="mt-6 space-y-4">
        {p.uses.map((u) => (
          <article key={u.title} className={card}>
            <h3 className="font-display text-lg font-bold">{u.title}</h3>
            <p className="mt-2 text-muted">{u.text}</p>
          </article>
        ))}
      </div>

      <h2 className={h2}>Tests</h2>
      <p className="mt-4 max-w-2xl text-muted">15 tests run with no model and no external server. They cover:</p>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-muted marker:text-primary">
        {p.tests.map((t) => <li key={t}>{t}</li>)}
      </ul>

      <h2 className={h2}>Limits</h2>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-muted marker:text-primary">
        {p.limits.map((l) => <li key={l}>{l}</li>)}
      </ul>
    </main>
  );
}
