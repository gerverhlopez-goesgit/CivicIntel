import Evidence from "./Evidence";
import Link from "next/link";
import type { ReactNode } from "react";
import CoastHeader, { type LabPage } from "../coast/CoastHeader";
import a from "../coast/atlas.module.css";
import s from "./studio.module.css";

export function Studio({
  page,
  children,
  wide = false,
}: {
  page: LabPage;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <div className={s.frame} id="top">
      <div className={a.page + " " + s.header}>
        <a href="#main-content" className={a.skip}>
          Skip to content
        </a>
        <CoastHeader page={page} standalone={false} />
      </div>
      <main id="main-content" className={wide ? s.wide : a.container}>
        {children}
      </main>
      <footer className={a.container + " " + s.footer}>
        <span>
          Research and graphics by <strong>Civic Intelligence Lab</strong>
        </span>
        <nav aria-label="Footer">
          <Link href="/#research">Research</Link>
          <a href="/about#approach">Methods</a>
          <a href="#top">Back to top ↑</a>
        </nav>
      </footer>
    </div>
  );
}

export function Lead({
  tag,
  title,
  children,
  link,
  action,
}: {
  tag: string;
  title: string;
  children: ReactNode;
  link: string;
  action: string;
}) {
  return (
    <div className={s.lead}>
      <span className={s.pill}>{tag}</span>
      <h1>{title}</h1>
      <div className={s.deck}>
        <p>{children}</p>
        <a href={link}>
          {action} <span aria-hidden="true">{link.startsWith("#") ? "↓" : "→"}</span>
        </a>
      </div>
    </div>
  );
}

export function Notes({
  id = "methods",
  tag = "Sources and methods",
  title,
  children,
  items,
}: {
  id?: string;
  tag?: string;
  title: string;
  children: ReactNode;
  items: [string, ReactNode][];
}) {
  return (
    <section id={id} className={s.notes}>
      <div>
        <div className={s.label}>{tag}</div>
        <h2>{title}</h2>
        {children}
      </div>
      <div>
        {items.map(([q, answer], i) => (
          <details key={q} open={i === 0}>
            <summary>{q}</summary>
            <div>{answer}</div>
          </details>
        ))}
      </div>
    </section>
  );
}

export function Records({ items }: { items: { href: string; label: string; note: string }[] }) {
  return (
    <div className={s.records}>
      {items.map(({ href, label, note }, i) => (
        <a key={href} href={href}>
          <span className={s.label}>{String(i + 1).padStart(2, "0")}</span>
          <span>
            <b>{label}</b>
            <small>{note}</small>
          </span>
          <span aria-hidden="true">{href.startsWith("/") ? "→" : "↗︎"}</span>
        </a>
      ))}
    </div>
  );
}

type Sample = {
  source: string;
  target: string;
  relation: string;
  date_or_period: string;
  details: string;
  source_url: string;
  id: string;
};
type Dataset = { nodes: { id: string; label: string }[]; edges: Sample[] };
export function NetworkRecords({
  dataset,
  ids,
  href,
}: {
  dataset: Dataset;
  ids: string[];
  href: string;
}) {
  const name = (id: string) => dataset.nodes.find((n) => n.id === id)?.label ?? id;
  const edges = ids.flatMap((id) => {
    const e = dataset.edges.find((row) => row.id === id);
    return e ? [{ ...e, source: name(e.source), target: name(e.target) }] : [];
  });
  return <Evidence edges={edges} count={dataset.edges.length} href={href} />;
}
