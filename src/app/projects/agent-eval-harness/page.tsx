import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { evalHarness as p } from "@/content/agent-eval-harness";
import { person } from "@/content/portfolio";

export const metadata: Metadata = {
  title: `${p.name} | ${person.name}`,
  description: p.summary,
  openGraph: { title: p.name, description: p.summary, type: "article" },
};

const h2 = "mt-14 text-2xl font-bold";
const link = "font-semibold text-primary hover:underline";
const card = "rounded-2xl border border-line bg-surface p-6";

export default function AgentEvalHarness() {
  return (
    <main className="mx-auto max-w-4xl px-5 py-16 sm:px-8 sm:py-24">
      <Link href="/" className={link}>&larr; {person.name}</Link>

      <header className="mt-8">
        <p className="text-sm font-semibold text-primary">{p.kind}</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">{p.name}</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{p.summary}</p>
        <ul className="mt-5 flex flex-wrap gap-2">
          {p.stack.map((s) => (
            <li key={s} className="rounded-full bg-bg px-3 py-1 text-xs font-medium ring-1 ring-line">{s}</li>
          ))}
        </ul>
        <nav className="mt-5 flex flex-wrap gap-5">
          <a className={link} href={p.repoUrl} rel="noopener">Source on GitHub</a>
          <a className={link} href={p.findingsUrl} rel="noopener">Full findings log</a>
        </nav>
      </header>

      <h2 className={h2}>The problem</h2>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{p.problem}</p>

      <h2 className={h2}>How it works</h2>
      <ol className="mt-6 grid gap-4 sm:grid-cols-2">
        {p.flow.map((step, i) => (
          <li key={step.name} className={card}>
            <p className="text-sm font-semibold text-primary">Step {i + 1}</p>
            <h3 className="mt-1 font-semibold">{step.name}</h3>
            <p className="mt-2 text-muted">{step.text}</p>
          </li>
        ))}
      </ol>

      <h2 className={h2}>Design decisions</h2>
      <div className="mt-6 space-y-4">
        {p.decisions.map((d) => (
          <article key={d.title} className={card}>
            <h3 className="font-semibold">{d.title}</h3>
            <p className="mt-2 text-muted">{d.text}</p>
          </article>
        ))}
      </div>

      <h2 className={h2}>Results so far</h2>
      <p className="mt-4 max-w-2xl text-muted">{p.results.intro}</p>
      <div className="mt-6 space-y-8">
        {p.results.charts.map((c) => (
          <figure key={c.src} className={card}>
            <Image src={c.src} alt={c.alt} width={1600} height={960} sizes="(min-width: 896px) 832px, 100vw"
              className="h-auto w-full rounded-lg ring-1 ring-line" />
            <figcaption className="mt-4">
              <p className="font-semibold">{c.title}</p>
              <p className="mt-1 text-muted">{c.text}</p>
            </figcaption>
          </figure>
        ))}
      </div>

      <h2 className={h2}>What I found</h2>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-muted">
        {p.findings.map((f) => <li key={f}>{f}</li>)}
      </ul>

      <h2 className={h2}>What is next</h2>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-muted">
        {p.next.map((n) => <li key={n}>{n}</li>)}
      </ul>
      <p className="mt-6 text-sm text-muted">
        These results are from the first version of the benchmark and will be updated as the harder cases and judge calibration land.
      </p>
    </main>
  );
}
