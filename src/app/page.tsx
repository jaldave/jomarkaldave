import Image from "next/image";
import Link from "next/link";
import { aiWork, education, experience, person, profile, projects, skills } from "@/content/portfolio";

const h2 = "font-display mt-24 text-3xl font-bold sm:text-4xl";

function Section({ n, label, title }: { n: string; label: string; title: string }) {
  return (
    <div className="reveal mt-24">
      <p className="eyebrow">{n} &middot; {label}</p>
      <h2 className={h2.replace("mt-24 ", "mt-4 ")}>{title}</h2>
    </div>
  );
}

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-20">
      <div className="glow" aria-hidden="true" />
      <header className="flex flex-col-reverse items-start gap-10 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-2xl">
          <p className="rise chip inline-flex items-center gap-2" style={{ "--i": 0 } as React.CSSProperties}>
            <span className="h-2 w-2 rounded-full bg-primary" />
            {profile.title}
          </p>
          <h1 className="rise font-display mt-5 text-5xl font-bold leading-[1.05] sm:text-6xl" style={{ "--i": 1 } as React.CSSProperties}>
            {person.name}
          </h1>
          <p className="rise mt-5 text-xl font-medium sm:text-2xl" style={{ "--i": 2 } as React.CSSProperties}>{profile.tagline}</p>
          <p className="rise mt-4 text-lg leading-relaxed text-muted" style={{ "--i": 3 } as React.CSSProperties}>{profile.summary}</p>
          <nav className="rise mt-8 flex flex-wrap gap-3" style={{ "--i": 4 } as React.CSSProperties}>
            {person.email && <a className="btn btn-primary" href={`mailto:${person.email}`}>Say hello &rarr;</a>}
            {person.linkedinUrl && <a className="btn" href={person.linkedinUrl} rel="noopener">LinkedIn</a>}
            {person.githubUrl && <a className="btn" href={person.githubUrl} rel="noopener">GitHub</a>}
            <a className="btn" href={person.studio.url}>{person.studio.name} &middot; my studio</a>
          </nav>
        </div>
        <div className="rise shrink-0" style={{ "--i": 2 } as React.CSSProperties}>
          <Image src={person.photo} alt={person.name} width={208} height={208} priority
            className="h-36 w-36 rounded-full object-cover ring-1 ring-line sm:h-44 sm:w-44" />
        </div>
      </header>


      <Section n="01" label="Experience" title="Where I've built things" />
      <ol className="mt-8 space-y-5 border-l border-line pl-6 sm:pl-8">
        {experience.map((e) => (
          <li key={e.role} className="reveal card relative">
            <span className="absolute -left-[2.15rem] top-8 h-3 w-3 rounded-full bg-primary sm:-left-[2.65rem]" />
            <h3 className="font-display text-xl font-bold">{e.role}</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-muted marker:text-primary">
              {e.points.map((p) => <li key={p}>{p}</li>)}
            </ul>
          </li>
        ))}
      </ol>

      <Section n="02" label="AI engineering" title="Making AI earn its place" />
      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {aiWork.map((a) => (
          <article key={a.title} className="reveal card">
            <h3 className="font-display text-lg font-bold">{a.title}</h3>
            <p className="mt-2 text-muted">{a.text}</p>
            {a.href && <Link href={a.href} className="link mt-4 inline-flex">Read the case study &rarr;</Link>}
          </article>
        ))}
      </div>

      <Section n="03" label="Projects" title="Things I've shipped" />
      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {projects.map((p) => (
          <article key={p.name} className="reveal card flex flex-col">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-primary">{p.kind}</p>
              {p.status && <span className="chip font-bold text-muted">{p.status}</span>}
            </div>
            <h3 className="font-display mt-2 text-2xl font-bold">{p.name}</h3>
            <p className="mt-2 text-muted">{p.text}</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {p.stack.map((s) => <li key={s} className="chip">{s}</li>)}
            </ul>
            {(p.url || p.caseStudyHref || p.repoUrl) && (
              <div className="mt-auto flex flex-wrap gap-x-5 gap-y-2 pt-5">
                {p.url && <a href={p.url} className="link">Visit {p.name} &rarr;</a>}
                {p.caseStudyHref && <Link href={p.caseStudyHref} className="link">Case study &rarr;</Link>}
                {p.repoUrl && <a href={p.repoUrl} rel="noopener" className="link">GitHub &rarr;</a>}
              </div>
            )}
          </article>
        ))}
      </div>

      <Section n="04" label="Skills" title="Tools I reach for" />
      <dl className="mt-8 grid gap-5 sm:grid-cols-2">
        {skills.map((s) => (
          <div key={s.group} className="reveal card">
            <dt className="font-display font-bold">{s.group}</dt>
            <dd className="mt-3 flex flex-wrap gap-2">
              {s.items.map((i) => <span key={i} className="chip">{i}</span>)}
            </dd>
          </div>
        ))}
      </dl>

      <footer className="reveal mt-24 text-center">
        <p className="text-sm text-muted">{education.degree}</p>
        <p className="font-display mt-6 text-4xl font-bold sm:text-5xl">
          Let&apos;s build something together.
        </p>
        {person.email && <a className="btn btn-primary mt-8" href={`mailto:${person.email}`}>{person.email}</a>}
      </footer>
    </main>
  );
}
