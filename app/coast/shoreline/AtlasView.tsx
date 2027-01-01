import { useRef, useState } from "react";
import credits from "./credits.json";
import { views } from "./assets";
import relief from "./media/relief.webp";
import borders from "../cameras/outline.json";
import { sites, type Site } from "./sites";
import s from "./shoreline.module.css";

const paths = {
  grow: "M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5",
  back: "M20 12H4m7-7-7 7 7 7",
  forward: "M4 12h16m-7-7 7 7-7 7",
  down: "M12 4v16m-7-7 7 7 7-7",
  close: "M5 5l14 14M5 19 19 5",
  layers: "m2 8 10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5",
  download: "M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",
};
export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
export function info(t: Site) {
  const c = credits[t.slug];
  return { ...c, ...views[c.key as keyof typeof views], title: c.photo };
}
export function Credit({ site }: { site: Site }) {
  const c = info(site);
  return (
    <>
      <a href={c.url}>{c.title}</a> · {c.author}, {c.year} ·{" "}
      {c.rights ? <a href={c.rights}>{c.license}</a> : c.license}
    </>
  );
}
export function SceneLink({ scene }: { scene: { id: string; date: string } }) {
  return (
    <a
      href={
        "https://earth-search.aws.element84.com/v1/collections/sentinel-2-l2a/items/" + scene.id
      }
    >
      {scene.date}
    </a>
  );
}
export function coords(t: Site) {
  const c = info(t);
  return c.lat.toFixed(3) + "° N  ·  " + Math.abs(c.lon).toFixed(3) + "° W";
}
// Use the same equirectangular graticule as the camera atlas. Labels have
// separate positions so close sites remain distinct on small screens.
const labels = [
  [152, 83],
  [169, 160],
  [192, 232],
  [223, 306],
  [263, 370],
  [341, 427],
  [370, 496],
];
const locations = sites.map((t, i) => {
  const c = credits[t.slug];
  const [lx, ly] = labels[i];
  return { x: 18 + (129.05 + c.lon) * 35.1, y: 18 + (42.88 - c.lat) * 46.5, lx, ly };
});
type PanelProps = {
  index: number;
  pick: (i: number) => void;
  open: (mode: "photo" | "satellite") => void;
};
export function StateMap({ index, pick, open }: PanelProps) {
  const t = sites[index],
    c = info(t);
  return (
    <div className={s.mapWrap} id="study-map">
      <div className={s.mapWindow}>
        <div className={s.plane} role="group" aria-label="Seven beaches, north to south">
          <svg className={s.base} viewBox="0 0 540 540" aria-hidden="true">
            <image href={relief.src} y="-124" width="540" height="788" />
            <g transform="translate(18 18)" fill="none">
              <path d={borders.counties} stroke="#807e66" opacity=".42" strokeWidth=".65" />
              <path d={borders.california} stroke="#5a766b" strokeWidth="1.25" />
            </g>
            <g transform="translate(31 38)" fill="#193e50">
              <text y="-14" fontSize="13" textAnchor="middle">
                N
              </text>
              <path d="M0 -8L-8 14 0 10 8 14Z" stroke="#193e50" fill="white" />
              <path d="M0 -8L-8 14 0 10Z" />
            </g>
            <text
              x="37"
              y="390"
              fontSize="13"
              letterSpacing="2.6"
              fill="#386477"
              transform="rotate(21 37 390)"
            >
              Pacific Ocean
            </text>
            {locations.map(({ x, y, lx, ly }, i) => (
              <g key={i} className={s.marker} onClick={() => pick(i)}>
                <path
                  d={"M" + lx + " " + ly + " H" + (x - 21) + " L" + x + " " + y}
                  fill="none"
                  stroke={i === index ? "#172f54" : "#456276"}
                  strokeWidth={i === index ? 2 : 1.25}
                />
                {index === i && (
                  <circle
                    key={i}
                    className={s.ring}
                    cx={x}
                    cy={y}
                    r="15"
                    fill="#d95d39"
                    fillOpacity=".25"
                    stroke="#bb4725"
                  />
                )}
                <circle
                  cx={x}
                  cy={y}
                  r={index === i ? 8.5 : 6}
                  stroke="white"
                  strokeWidth="2"
                  fill={i === index ? "#d95d39" : "#1B4332"}
                />
                <circle cx={x} cy={y} r="18" fill="transparent" />
              </g>
            ))}
          </svg>
          {sites.map((p, i) => (
            <button
              key={p.slug}
              type="button"
              id={"pick-" + p.slug}
              aria-label={p.name}
              aria-pressed={i === index}
              className={s.pin}
              onClick={() => pick(i)}
              style={{
                right: (540 - locations[i].lx) / 5.4 + "%",
                top: locations[i].ly / 5.4 + "%",
              }}
            >
              {p.short}
            </button>
          ))}
          <button
            type="button"
            className={s.inset}
            aria-label={"Compare satellite images of " + t.name}
            onClick={() => open("satellite")}
          >
            <span
              key={c.key}
              className={s.zoom}
              style={{ backgroundImage: "url(" + c.after + ")" }}
            />
            <span>
              Satellite <Icon name="grow" />
            </span>
          </button>
          <div className={s.scale}>
            ≈100 km
            <span />
          </div>
        </div>
      </div>
      <div className={s.mapFoot}>
        <span>Approximate locations</span>
        <a
          href="#image-sources"
          onClick={() => {
            const el = document.querySelector<HTMLDetailsElement>("#image-sources");
            if (el) el.open = true;
          }}
        >
          Map credits
        </a>
      </div>
      <a className={s.mobileLink} href="#beach-result">
        View {t.name} results <Icon name="down" />
      </a>
    </div>
  );
}
export function FieldPhoto({ site, open }: { site: Site; open: PanelProps["open"] }) {
  const c = info(site);
  return (
    <div className={s.banner}>
      <button
        className={s.photo}
        type="button"
        onClick={() => open("photo")}
        aria-label={"View full photograph of " + site.name}
      >
        <span
          key={c.key}
          className={s.zoom}
          style={{
            backgroundImage: "url(" + c.photo + ")",
            backgroundPosition: "50% " + c.position + "%",
          }}
        />
        <span className={s.expand}>
          <Icon name="grow" />
        </span>
      </button>
      <button className={s.switcher} type="button" onClick={() => open("satellite")}>
        <Icon name="layers" />
        Compare satellite images <Icon name="forward" />
      </button>
    </div>
  );
}
export function Viewer({
  index,
  pick,
  mode,
  close,
}: {
  index: number;
  pick: (i: number) => void;
  mode: "photo" | "satellite";
  close: () => void;
}) {
  const dlg = useRef<HTMLDialogElement>(null);
  const [pos, setPos] = useState(50);
  const t = sites[index],
    c = info(t);
  const sat = mode === "satellite";
  return (
    <dialog
      ref={(el) => {
        dlg.current = el;
        if (el && !el.open) el.showModal();
      }}
      className={s.dialog}
      aria-labelledby="view-title"
      onClose={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) dlg.current?.close();
      }}
    >
      <div>
        <div className={s.dialogTitle}>
          <div>
            <div className={s.eyebrow}>{sat ? "Sentinel-2 · Local view" : "Field photo"}</div>
            <h2 id="view-title">{t.name}</h2>
          </div>
          <button
            type="button"
            aria-label="Close viewer"
            className={s.iconBtn}
            onClick={() => dlg.current?.close()}
          >
            <Icon name="close" />
          </button>
        </div>
        {sat ? (
          <>
            <div className={s.wipe} style={{ backgroundImage: "url(" + c.after + ")" }}>
              <div
                className={s.old}
                key={c.key}
                style={{
                  backgroundImage: "url(" + c.before + ")",
                  clipPath: "inset(0 " + (100 - pos) + "% 0 0)",
                }}
              />
              <span className={s.divider} style={{ left: pos + "%" }}>
                <b aria-hidden="true">‹ ›</b>
              </span>
              <span className={s.year}>{c.scenes[0].date}</span>
              <span className={s.year}>{c.scenes[1].date}</span>
              <input
                type="range"
                min={0}
                max={100}
                value={pos}
                onChange={(e) => setPos(e.currentTarget.valueAsNumber)}
                aria-label="Share of view showing the earlier satellite image"
                aria-valuetext={pos + "% earlier image, " + (100 - pos) + "% later image"}
              />
            </div>
            <div className={s.viewerCopy}>
              <div className={s.coords}>Center · {coords(t)} · 5.6 km across · North up</div>
              <p>
                Drag the divider or use the arrow keys. Tides, waves and light can shift the visible
                waterline. The historical figures come from separate USGS surveys.
              </p>
              <small>
                Contains modified Copernicus Sentinel data (2023, 2025).{" "}
                <SceneLink scene={c.scenes[0]} /> · <SceneLink scene={c.scenes[1]} />
              </small>
            </div>
          </>
        ) : (
          <>
            <div
              className={s.fullPhoto}
              role="img"
              aria-label={c.caption}
              style={{ backgroundImage: "url(" + c.photo + ")" }}
            />
            <div className={s.viewerCopy}>
              <p>{c.caption}.</p>
              <small>
                <Credit site={t} /> · Wikimedia Commons. Resized and converted to WebP.
              </small>
            </div>
          </>
        )}
        <div className={s.viewFoot}>
          <button
            className={s.iconBtn}
            type="button"
            aria-label="Previous location"
            onClick={() => pick((index + 6) % 7)}
          >
            <Icon name="back" />
          </button>
          <select
            aria-label="Change beach"
            value={index}
            onChange={(e) => pick(Number(e.target.value))}
          >
            {sites.map((p, i) => (
              <option key={p.slug} value={i}>
                {p.name}
              </option>
            ))}
          </select>
          <button
            className={s.iconBtn}
            type="button"
            aria-label="Next location"
            onClick={() => pick((index + 1) % 7)}
          >
            <Icon name="forward" />
          </button>
        </div>
      </div>
    </dialog>
  );
}
