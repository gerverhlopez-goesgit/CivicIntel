import { sites, total, sign, unit, source, type Site } from "./sites";
import { Icon, FieldPhoto } from "./AtlasView";
import s from "./shoreline.module.css";

const field = 91.44;
const years = (t: Site) => t.early + (t.early.includes("–") ? " to " : "–") + t.late;
function distance(t: Site) {
  if (total(t)) return { value: "49.4 m", scale: "Just over half a football field." };
  const starts = t.early.split("–").map(Number);
  const lengths = starts.map((y) => Math.abs(t.local) * (Number(t.late) - y)).reverse();
  const both = lengths.length > 1;
  const value = "≈" + lengths.map((n) => Math.round(n)).join("–") + " m";
  const scale = both
    ? lengths.map((n) => (n / field).toFixed(1)).join("–") +
      " football fields, depending on the first survey year."
    : t.slug === "mission"
      ? "About one football field, goal line to goal line."
      : "About " + (lengths[0] / field).toFixed(1) + " football fields.";
  return { value, scale };
}
function Diagram({ t }: { t: Site }) {
  const loss = t.local < 0;
  const first = loss ? 30 : 70,
    last = 100 - first;
  return (
    <div className={s.diagram} aria-hidden="true">
      <svg preserveAspectRatio="none" viewBox="0 0 500 70" width="100%" height="100%">
        <defs>
          <pattern id="sand" width="19" height="14" patternUnits="userSpaceOnUse">
            <path d="M4 3h1m8 7h1" stroke="#907849" opacity=".28" strokeWidth="1.6" />
          </pattern>
          <pattern id="ripples" width="52" height="20" patternUnits="userSpaceOnUse">
            <path
              d="M0 5q5 -3 10 0 t10 0 M26 15q5 -3 10 0t10 0"
              stroke="white"
              opacity=".68"
              fill="none"
            />
          </pattern>
        </defs>
        <rect width="500" height="70" fill="#f5e9d1" />
        <rect width="500" height="70" fill="url(#sand)" />
        <g transform={"translate(" + last * 5 + " 0)"}>
          <path d="M-400 0H-4Q1 15-5 22T-4 42T-5 70H-400Z" fill="#a0cfdb" />
          <path d="M-400 0H-4Q1 15-5 22T-4 42T-5 70H-400Z" fill="url(#ripples)" />
          <path
            d="M-17 0Q-12 13-18 22T-17 42T-18 70"
            fill="none"
            stroke="#d6f0ea"
            strokeWidth="25"
          />
          <path d="M-7 0Q-2 12-8 22T-7 42T-8 70" fill="none" stroke="white" strokeWidth="3" />
        </g>
        <path
          d={"M" + first * 5 + " 0v70"}
          stroke="#27455b"
          strokeWidth="2"
          strokeDasharray="4 3"
        />
        <path d={"M" + last * 5 + " 0v70"} stroke="currentColor" strokeWidth="3" />
        <g transform={loss ? "" : "translate(500 0) scale(-1 1)"}>
          <path
            d="M161 35h176m-12-9 12 9-12 9"
            stroke="#183648"
            strokeWidth="2.6"
            strokeLinejoin="round"
            fill="none"
          />
        </g>
      </svg>
      <span>Sea</span>
      <span>Land</span>
      <b style={{ left: first + "%" }}>{t.early}</b>
      <b style={{ left: last + "%" }}>{t.late}</b>
    </div>
  );
}
export function Result({
  index,
  pick,
  open,
}: {
  index: number;
  pick: (i: number) => void;
  open: (mode: "satellite" | "photo") => void;
}) {
  const t = sites[index],
    shift = distance(t),
    loss = t.local < 0,
    all = total(t);
  return (
    <article
      id="beach-result"
      aria-labelledby="site-name"
      tabIndex={-1}
      className={s.card}
      data-dir={loss ? "in" : "out"}
    >
      <FieldPhoto site={t} open={open} />
      <div className={s.reading}>
        <div className={s.siteTop}>
          <div>
            <div className={s.eyebrow}>
              <span>0{index + 1} / 07</span> · {t.county}
              {t.slug === "ocean" ? "" : " County"}
            </div>
            <h2 id="site-name">{t.name}</h2>
          </div>
          <div className={s.controls}>
            <button
              type="button"
              aria-label="Previous beach"
              className={s.iconBtn}
              onClick={() => pick((index + 6) % 7)}
            >
              <Icon name="back" />
            </button>
            <button
              type="button"
              aria-label="Next beach"
              className={s.iconBtn}
              onClick={() => pick((index + 1) % 7)}
            >
              <Icon name="forward" />
            </button>
          </div>
        </div>
        <p className={s.where}>{t.where}</p>
        <div className={s.metrics}>
          <div>
            <span>{all ? "Maximum retreat" : "Local extreme"}</span>
            <b>
              {sign(t.local)}{" "}
              <small>
                {unit(t)}
                {all ? " total" : ""}
              </small>
            </b>
          </div>
          <div>
            <span>{all ? "Beach average" : t.region + " average"}</span>
            <b>
              {sign(t.mean)}{" "}
              <small>
                {unit(t)}
                {all ? " total" : ""}
              </small>
            </b>
          </div>
        </div>
        <div className={s.scaleHeading}>
          <strong>
            {shift.value} {loss ? "inland" : "seaward"}
          </strong>
          <a
            href={all ? "#ocean-total" : "#estimate"}
            className={s.mono}
            onClick={() => {
              const el = document.querySelector<HTMLDetailsElement>(
                all ? "#ocean-total" : "#estimate",
              );
              if (el) el.open = true;
            }}
          >
            {all ? "Measured total" : "How we estimated it"}
          </a>
        </div>
        <p className={s.scaleCopy}>{shift.scale}</p>
        <Diagram t={t} />
        <div className={s.chartFoot}>
          <span>Shoreline positions · Schematic</span>
          <a href={source(t)}>USGS · {all ? "p. 14" : "Table " + t.table} ↗︎</a>
        </div>
      </div>
    </article>
  );
}
export function Chart({
  index,
  choose,
  download,
}: {
  index: number;
  choose: (i: number) => void;
  download: string;
}) {
  return (
    <section id="compare" className={s.block}>
      <div className={s.eyebrow}>Field notes · North to south</div>
      <div className={s.chartTitle}>
        <h2>Where did the shoreline retreat?</h2>
        <a href={download} className={s.download} download="CivicIntel_Seven_Shorelines.csv">
          <Icon name="download" /> Download CSV
        </a>
      </div>
      <p>
        Bars to the left show retreat. Bars to the right show where the shoreline advanced. Select a
        row to explore that beach.
      </p>
      <div className={s.table}>
        <div className={s.columns}>
          <span>Beach</span>
          <span>Survey years</span>
          <span className={s.legend}>
            <b>← Inland</b>
            <b>Seaward →</b>
          </span>
          <span>Local change</span>
        </div>
        {sites.map((t, i) => (
          <a
            key={t.slug}
            href={"?site=" + t.slug + "#explore"}
            className={s.row}
            aria-current={index === i ? "location" : undefined}
            data-dir={t.local < 0 ? "in" : "out"}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
              e.preventDefault();
              choose(i);
            }}
          >
            <span className={s.beach}>
              <span className={s.mono}>0{i + 1}</span>
              {t.name}
            </span>
            <span className={s.dates}>{years(t)}</span>
            {total(t) ? (
              <span className={s.unitTag}>8-year total</span>
            ) : (
              <span className={s.axis} aria-hidden="true">
                <i style={{ width: (Math.abs(t.local) / 7) * 50 + "%" }} />
              </span>
            )}
            <strong>
              {sign(t.local)}{" "}
              <span>
                {unit(t)}
                {total(t) ? " total" : ""}
              </span>
            </strong>
            <Icon name="forward" />
          </a>
        ))}
      </div>
      <p className={s.explain}>
        <strong>Why no bar for Ocean Beach?</strong> USGS reported 49.4 meters of retreat over eight
        years at one spot. The bars show annual rates from different survey periods, so they can’t
        rank today’s erosion.
      </p>
    </section>
  );
}
export { distance, years };
