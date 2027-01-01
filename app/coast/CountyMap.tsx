"use client";

import { useEffect, useRef, useState } from "react";
import geo from "./california-map.json";
import snapshot from "./county-snapshot.json";
import h from "./home.module.css";
import { Arrow, Chevron, Crosshair } from "./Graphics";
import s from "./atlas.module.css";

const concentrationUnit = (
  <span className={h.concentration} aria-label="micrograms per cubic meter">
    µg/m<sup>³</sup>
  </span>
);

type Layer = "pm25" | "pollutionPercentile" | "counties";
type Reading = { name: string; pm25: number | null; pollutionPercentile: number | null };
type Phase = "snapshot" | "checking" | "ready" | "offline";
const layers = {
  pm25: {
    title: "PM2.5",
    unit: "µg/m³",
    bins: [6.5, 8, 9.5, 11],
    colors: ["#d6e6fc", "#96bff3", "#5788da", "#2b54aa", "#1e3a8a"],
  },
  pollutionPercentile: {
    title: "Pollution burden",
    unit: "Mean percentile",
    bins: [20, 40, 60, 80],
    colors: ["#dcf3e6", "#a9ddbf", "#60b18a", "#32805c", "#1b4332"],
  },
};
const key = (name: string) =>
  name
    .trim()
    .toLowerCase()
    .replace(/^county of /, "")
    .replace(/ (city and county|county)$/, "")
    .replace(/[^a-z]/g, "");
function parse(data: unknown): Reading[] {
  if (!data || typeof data !== "object" || !("counties" in data) || !Array.isArray(data.counties))
    throw Error("Missing counties");
  const byName = new Map<string, Reading>();
  const valid = (n: unknown, limit: number) =>
    typeof n === "number" && Number.isFinite(n) && n >= 0 && n <= limit ? n : null;
  for (const row of data.counties) {
    if (typeof row?.name !== "string") continue;
    byName.set(key(row.name), {
      name: row.name,
      pm25: valid(row.pm25, 200),
      pollutionPercentile: valid(row.pollutionPercentile, 100),
    });
  }
  const next = geo.counties.map((c) => byName.get(key(c.name)));
  if (
    next.some((row) => !row) ||
    !next.some((row) => row?.pm25 != null || row?.pollutionPercentile != null)
  )
    throw Error("Incomplete county data");
  return next as Reading[];
}
const cached = parse(snapshot);
const zoomSteps = [1, 1.5, 2.25, 3.5];
const initial = geo.counties.findIndex((c) => c.name === "Alameda");
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function CountyMap({
  standalone,
  preview = false,
}: {
  standalone: boolean;
  preview?: boolean;
}) {
  const [rows, setRows] = useState<Reading[]>(cached);
  const [phase, setPhase] = useState<Phase>("snapshot");
  const [attempt, setAttempt] = useState(0);
  const [selection, setSelection] = useState(initial);
  const [hover, setHover] = useState<number | null>(null);
  const [layer, setLayer] = useState<Layer>("pm25");
  const [zoom, setZoom] = useState(0);
  const [size, setSize] = useState([540, 356]);
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const update = () => setSize([el.clientWidth || 540, el.clientHeight || 356]);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (standalone) return;
    const controller = new AbortController();
    let active = true;
    const timer = setTimeout(() => controller.abort(), 40000);
    fetch("/api/california-pollution", { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw Error("API unavailable");
        return r.json();
      })
      .then(parse)
      .then((next) => {
        if (active) {
          setRows(next);
          setPhase("ready");
        }
      })
      .catch(() => {
        if (active) setPhase("offline");
      })
      .finally(() => clearTimeout(timer));
    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [standalone, attempt]);

  const metric = layer === "counties" ? null : layers[layer];
  const active = hover ?? selection;
  const point = geo.counties[active];
  const value = layer === "counties" ? null : rows[active][layer];
  const missing = layer !== "counties" && rows.some((row) => row[layer] === null);
  function countyColor(i: number) {
    if (layer === "counties") return i === selection ? "#1E3A8A" : "#C8DCF3";
    const n = rows[i][layer],
      m = layers[layer];
    return n === null ? "#A4A7AE" : m.colors[m.bins.filter((b) => n >= b).length];
  }
  const [width, height] = size;
  const scale = Math.min(height / 375, width / 380) * zoomSteps[zoom];
  const viewW = width / scale,
    viewH = height / scale;
  const [sx, sy] = geo.counties[selection].p;
  const ox = zoom
    ? clamp(sx - viewW / 2, Math.min(118, 440 - viewW), Math.max(118, 440 - viewW))
    : 280 - viewW / 2;
  const oy = zoom
    ? clamp(sy - viewH / 2, Math.min(19, 379 - viewH), Math.max(19, 379 - viewH))
    : 198 - viewH / 2;
  const x = (point.p[0] - ox) * scale,
    y = (point.p[1] - oy) * scale;
  const labelWidth = Math.min(width - 16, width < 410 ? 146 : 167);
  const toRight = x + labelWidth + 26 <= width - 8;
  const left = clamp(
    x + (toRight ? 1 : -1) * Math.min(54, width * 0.087) - (toRight ? 0 : labelWidth),
    8,
    width - labelWidth - 8,
  );
  const preferBelow = y < 79 && x < width * 0.67;
  const idealTop = preferBelow ? y + 22 : y - 74;
  const avoidLegend = metric && left < 201 && idealTop + 75 > height - 98;
  const top = clamp(avoidLegend ? height - 173 : idealTop, 8, height - 78);
  const labelEdge = toRight ? left : left + labelWidth;
  const legendWidth = metric ? 100 / metric.colors.length : 0;

  return (
    <section id="atlas" className={preview ? h.air : s.atlas} aria-label="California county atlas">
      <div className={preview ? h.airContent : s.toolbar}>
        <label className={preview ? h.place : s.countySelector}>
          <svg
            aria-hidden="true"
            width="18"
            height="18"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
            <circle cx="12" cy="10" r="2.8" />
          </svg>
          <span aria-hidden="true">{geo.counties[preview ? active : selection].name} County</span>
          <Chevron />
          <select
            aria-label="Select a county"
            value={selection}
            onChange={(e) => {
              setSelection(Number(e.target.value));
              setHover(null);
            }}
          >
            {geo.counties.map((county, i) => (
              <option key={county.name} value={i}>
                {county.name} County
              </option>
            ))}
          </select>
        </label>
        {preview && (
          <div className={h.readout}>
            <strong>
              {layer === "counties"
                ? "58"
                : value === null
                  ? "No data"
                  : value.toFixed(layer === "pm25" ? 2 : 1)}
            </strong>
            {value !== null && (
              <span>{layer === "pm25" ? <> {concentrationUnit}</> : " / 100"}</span>
            )}
            {layer === "counties" && <span> counties</span>}
          </div>
        )}
        <label className={preview ? h.metric : s.layerSelector}>
          <svg
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 20 20"
            stroke="currentColor"
            strokeWidth="1.5"
            fill="none"
          >
            <path d="m2 6 8-4 8 4-8 4zM2 10l8 4 8-4M2 14l8 4 8-4" />
          </svg>
          <span>
            {metric?.title ?? "Counties"}
            {preview && layer === "pm25" ? " · 2022–2024" : ""}
          </span>
          <Chevron />
          <select
            aria-label="Map layer"
            value={layer}
            onChange={(e) => {
              setLayer(e.target.value as Layer);
              setHover(null);
            }}
          >
            <option value="pm25">PM2.5</option>
            <option value="pollutionPercentile">Pollution burden</option>
            <option value="counties">Counties</option>
          </select>
        </label>
        {preview && (
          <>
            <p>
              {layer === "pm25"
                ? "Average fine particle exposure, weighted by population. The estimate excludes wildfire smoke days."
                : layer === "counties"
                  ? "Select a county, then switch to PM2.5 or pollution burden to see the local estimate."
                  : "Average pollution burden percentile across census tracts, weighted by population. A higher value indicates greater burden."}
            </p>
            <a
              className={h.link}
              href={
                "/pollution/economics?county=" + encodeURIComponent(geo.counties[selection].name)
              }
            >
              Try the county calculator <Arrow />
            </a>
          </>
        )}
      </div>
      <div ref={stage} className={s.stage + (preview ? " " + h.map : "")}>
        <svg
          role="img"
          aria-label={`California, 58 counties. ${point.name} County. Select a county from the menu to move the marker.`}
          viewBox={`${ox} ${oy} ${viewW} ${viewH}`}
          className={s.mapSurface}
        >
          <g pointerEvents="none">
            <path d={geo.mx} fill="#F3F3EC" />
            <path d={geo.land} fill="#F3F3EC" />
            <path
              d={geo.graticule}
              stroke="#CBDBE4"
              strokeWidth=".64"
              strokeOpacity=".7"
              fill="none"
            />
            {geo.borders.map((d, i) => (
              <path
                key={i}
                d={d}
                stroke="#bdc6c8"
                strokeWidth=".9"
                fill="none"
                strokeDasharray="4 2"
              />
            ))}
            {zoom === 0 && (
              <g className={s.geoLabels}>
                {width >= 460 && (
                  <text x="374" y="81" textAnchor="middle">
                    NEVADA
                  </text>
                )}
                <text x="216" y="26" textAnchor="middle">
                  OREGON
                </text>
                <text x="142" y="252" textAnchor="middle" className={s.sea}>
                  Pacific Ocean
                </text>
              </g>
            )}
          </g>
          <g onPointerLeave={() => setHover(null)}>
            {geo.counties.map((county, i) => (
              <path
                key={county.name}
                d={county.d}
                fill={countyColor(i)}
                className={s.county}
                stroke="white"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") setHover(i);
                }}
                onClick={() => {
                  setSelection(i);
                  setHover(null);
                }}
              />
            ))}
          </g>
          <path
            d={geo.outline}
            fill="none"
            stroke="#37568b"
            strokeWidth=".8"
            vectorEffect="non-scaling-stroke"
            pointerEvents="none"
          />
          <path
            d={point.d}
            stroke="#942F1D"
            strokeWidth="1.7"
            fill="none"
            pointerEvents="none"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <svg aria-hidden="true" className={s.leader} viewBox={`0 0 ${width} ${height}`}>
          {!preview && (
            <path
              d={`M${x} ${y} L${labelEdge + (toRight ? -12 : 12)} ${top + 40} H${labelEdge}`}
              stroke="#334155"
              strokeWidth="1.25"
              fill="none"
            />
          )}
          <circle cx={x} cy={y} r="6.5" fill="#C84B31" stroke="white" strokeWidth="2.5" />
        </svg>
        {!preview && (
          <div className={s.callout} style={{ top, left, width: labelWidth }}>
            <span>{point.name} County</span>
            <strong>
              {metric === null
                ? "California"
                : value === null
                  ? "No data"
                  : value.toFixed(layer === "pm25" ? 2 : 1)}
              {metric !== null && value !== null && (
                <small>{layer === "pm25" ? <> {concentrationUnit}</> : " / 100"}</small>
              )}
            </strong>
          </div>
        )}
        <div className={s.zoom}>
          <button
            type="button"
            disabled={zoom === 3}
            aria-label="Zoom in"
            onClick={() => setZoom((z) => Math.min(3, z + 1))}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M1 8h14M8 1v14" fill="none" stroke="currentColor" strokeWidth="1.7" />
            </svg>
          </button>
          <button
            type="button"
            disabled={zoom === 0}
            aria-label="Zoom out"
            onClick={() => setZoom((z) => Math.max(0, z - 1))}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M1 8h14" stroke="currentColor" strokeWidth="1.7" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Reset map"
            onClick={() => {
              setZoom(0);
              setSelection(initial);
              setHover(null);
              setLayer("pm25");
            }}
          >
            <Crosshair />
          </button>
        </div>
        {metric && (
          <div
            className={s.legend}
            aria-label={`Cutoffs in ${metric.unit}. The first color is below ${metric.bins[0]}. The last is at least ${metric.bins[3]}.`}
          >
            <span>{layer === "pm25" ? <>PM2.5 {concentrationUnit}</> : "Mean percentile"}</span>
            <div className={s.ramp}>
              {metric.colors.map((color) => (
                <i key={color} style={{ background: color }} />
              ))}
            </div>
            <div className={s.ticks}>
              {metric.bins.map((b, i) => (
                <span style={{ left: legendWidth * (i + 1) + "%" }} key={b}>
                  {b}
                </span>
              ))}
            </div>
            {missing && <span>Gray = no data</span>}
          </div>
        )}
      </div>
      {preview ? (
        <details className={h.data} id="data">
          <summary>
            Data and methods <Chevron />
          </summary>
          <div id="methods">
            <p>
              Each census tract contributes to the county average in proportion to its population. A
              county average can hide differences between neighborhoods. The map shows historical
              estimates.
            </p>
            <p>
              CalEnviroScreen 5.0 · California OEHHA. County calculations by Civic Intelligence Lab.
              The CSV contains the snapshot saved on{" "}
              <time dateTime={snapshot.retrieved}>{snapshot.retrieved}</time>. Map boundaries from{" "}
              <a href="https://github.com/topojson/us-atlas">US Atlas</a> and{" "}
              <a href="https://github.com/topojson/world-atlas">World Atlas</a>.
            </p>
            <div className={h.ctas}>
              <a
                className={h.link}
                href="/coast/indicators.csv"
                download="CivicIntel_County_Indicators_2026-12-31.csv"
              >
                Download county CSV <Arrow />
              </a>
              <a className={h.link} href={snapshot.source}>
                Source CSV <Arrow up />
              </a>
            </div>
          </div>
        </details>
      ) : (
        <div className={s.mapFooter}>
          <span>
            {layer === "pm25"
              ? "PM2.5 · 2022–2024"
              : layer === "counties"
                ? "California · 58 counties"
                : "CalEnviroScreen 5.0"}
          </span>
          <a href="#data" className={s.under}>
            Data sources
          </a>
        </div>
      )}
      <span className={s.sr} aria-live="polite">
        {geo.counties[selection].name} County.{" "}
        {layer === "counties"
          ? "County boundaries"
          : `${layers[layer].title} ${rows[selection][layer] ?? "unavailable"} ${layers[layer].unit}`}
      </span>
      {phase === "offline" && (
        <p className={preview ? h.warning : s.warning} role="status">
          Showing saved county values. The data service is unavailable.{" "}
          <button
            onClick={() => {
              setPhase("checking");
              setAttempt((a) => a + 1);
            }}
          >
            Retry
          </button>
        </p>
      )}
      {phase === "checking" && (
        <p className={preview ? h.warning : s.warning} role="status">
          Checking for updates…
        </p>
      )}
    </section>
  );
}
