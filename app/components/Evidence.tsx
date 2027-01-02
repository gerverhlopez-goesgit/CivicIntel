"use client";
import { useState } from "react";
import s from "./studio.module.css";

type Sample = {
  source: string;
  target: string;
  relation: string;
  date_or_period: string;
  details: string;
  source_url: string;
  id: string;
};
export default function Evidence({
  edges,
  count,
  href,
}: {
  edges: Sample[];
  count: number;
  href: string;
}) {
  const [idx, choose] = useState(0);
  const edge = edges[idx];
  if (!edge) return <a href={href}>Explore the network →</a>;

  return (
    <article className={s.card}>
      <div className={s.row}>
        <div className={s.label}>Inside the network</div>
        <div className={s.pager}>
          <button
            aria-label="Previous record"
            onClick={() => choose((idx + edges.length - 1) % edges.length)}
          >
            ←
          </button>
          <span className={s.meta}>
            {idx + 1} / {edges.length}
          </span>
          <button aria-label="Next record" onClick={() => choose((idx + 1) % edges.length)}>
            →
          </button>
        </div>
      </div>
      <div aria-live="polite" aria-atomic="true">
        <div className={s.trace}>
          <b>{edge.source}</b>
          <span>{edge.relation.replaceAll("_", " ")}</span>
          <b>{edge.target}</b>
        </div>
        <p>{edge.details}</p>
        <p className={s.meta}>
          {edge.date_or_period} · <a href={edge.source_url}>Original record ↗︎</a>
        </p>
      </div>
      <a href={href}>View all {count} records →</a>
    </article>
  );
}
