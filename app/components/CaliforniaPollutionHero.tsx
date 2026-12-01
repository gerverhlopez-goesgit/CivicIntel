"use client";

import { useEffect, useMemo, useState } from "react";

/**
 * CivicIntel — compact California Pollution Explorer for the homepage.
 * Reuses the EXISTING /api/california-pollution endpoint.
 * Does not calculate or display dollar costs.
 */
type Point = [number, number];
type Polygon = Point[][];
type MultiPolygon = Point[][][];
type Metric = "pm25" | "pollutionPercentile";

type County = {
  name: string;
  fips: string;
  geometry: { type: "Polygon" | "MultiPolygon"; coordinates: Polygon | MultiPolygon };
  pm25: number | null;
  pollutionPercentile: number | null;
  pmTracts: number;
  burdenTracts: number;
};
type DataResponse = { counties: County[] };

const COLORS = ["#A3D4C2", "#80BFB4", "#54A99E", "#DDB77D", "#D58D67"];
const BINS: Record<Metric, number[]> = {
  pm25: [6.5, 8, 9.5, 11],
  pollutionPercentile: [20, 40, 60, 80],
};

function project([longitude, latitude]: Point): string {
  // Matches the projection used by the full California Pollution Explorer.
  return `${((longitude + 124.85) * 47 + 56).toFixed(1)},${((42.25 - latitude) * 60 + 36).toFixed(1)}`;
}
function polygonPath(rings: Polygon): string {
  return rings.filter((ring) => ring.length >= 3).map((ring) => `M${ring.map(project).join("L")}Z`).join(" ");
}
function countyPath(county: County): string {
  return county.geometry.type === "Polygon"
    ? polygonPath(county.geometry.coordinates as Polygon)
    : (county.geometry.coordinates as MultiPolygon).map(polygonPath).join(" ");
}
function fillFor(value: number | null, metric: Metric): string {
  if (value === null) return "#38515B";
  const idx = BINS[metric].findIndex((limit) => value < limit);
  return COLORS[idx === -1 ? COLORS.length - 1 : idx];
}
function formatValue(value: number | null, metric: Metric): string {
  if (value === null) return "No data";
  return metric === "pm25" ? `${value.toFixed(2)} µg/m³` : `${value.toFixed(1)} / 100`;
}

export default function CaliforniaPollutionHero() {
  const [counties, setCounties] = useState<County[]>([]);
  const [metric, setMetric] = useState<Metric>("pm25");
  const [selected, setSelected] = useState("Alameda");
  const [hovered, setHovered] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/california-pollution", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Official data service unavailable");
        return (await response.json()) as DataResponse;
      })
      .then((result) => {
        if (!Array.isArray(result.counties) || result.counties.length !== 58) {
          throw new Error("Incomplete county data");
        }
        setCounties(result.counties);
        setLoading(false);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setError(true);
          setLoading(false);
        }
      });
    return () => controller.abort();
  }, []);

  const lookup = useMemo(() => new Map(counties.map((county) => [county.name, county])), [counties]);
  const preview = lookup.get(hovered ?? selected) ?? lookup.get(selected) ?? counties[0];
  const metricDescription = metric === "pm25"
    ? "Estimated fine-particle concentration"
    : "Mean tract pollution-burden percentile";

  return (
    <div className="w-full max-w-[590px] rounded-[1.6rem] border border-[#42606B] bg-[#132E39] p-4 text-white shadow-2xl shadow-black/20 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#35535D] pb-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#E0B77B]">
            California pollution explorer
          </p>
          <p className="mt-1 text-xs text-[#AFC8CB]">58 counties · CalEnviroScreen 5.0</p>
        </div>
        <a
          href="/pollution"
          className="rounded-full border border-[#68858F] px-3 py-1.5 text-xs font-semibold text-[#F3D4A4] transition hover:border-[#E0B77B] hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0B77B]"
        >
          Full explorer ↗
        </a>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2" aria-label="Pollution indicator">
        <button
          type="button"
          onClick={() => setMetric("pm25")}
          aria-pressed={metric === "pm25"}
          className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${metric === "pm25" ? "border-[#E0B77B] bg-[#E0B77B] text-[#10232D]" : "border-[#55737D] text-[#D2E0E1] hover:border-[#E0B77B]"}`}
        >
          PM2.5
        </button>
        <button
          type="button"
          onClick={() => setMetric("pollutionPercentile")}
          aria-pressed={metric === "pollutionPercentile"}
          className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${metric === "pollutionPercentile" ? "border-[#E0B77B] bg-[#E0B77B] text-[#10232D]" : "border-[#55737D] text-[#D2E0E1] hover:border-[#E0B77B]"}`}
        >
          Pollution burden
        </button>
      </div>

      {loading ? (
        <div className="flex h-[360px] flex-col items-center justify-center gap-3 text-center" role="status">
          <span className="h-8 w-8 animate-spin rounded-full border-2 border-[#63858A] border-t-[#E0B77B]" />
          <p className="text-sm text-[#C9D9DA]">Loading California county data…</p>
        </div>
      ) : error ? (
        <div className="flex h-[360px] flex-col items-center justify-center gap-4 text-center" role="alert">
          <p className="max-w-xs text-sm leading-6 text-[#D8E5E5]">The official county data are temporarily unavailable.</p>
          <a className="rounded-full bg-[#E0B77B] px-5 py-2.5 text-sm font-semibold text-[#10232D]" href="/pollution">
            Open full explorer ↗
          </a>
        </div>
      ) : (
        <>
          <div className="mt-2 grid grid-cols-[minmax(0,1fr)_minmax(110px,0.52fr)] items-center gap-1 sm:gap-3">
            <svg
              viewBox="30 25 560 665"
              role="group"
              aria-label="California county pollution map. Choose a county on the map or using the county menu."
              className="h-[285px] w-full min-w-0 select-none sm:h-[340px]"
              preserveAspectRatio="xMidYMid meet"
            >
              {counties.map((county) => {
                const highlighted = county.name === selected || county.name === hovered;
                return (
                  <path
                    key={county.fips || county.name}
                    d={countyPath(county)}
                    fill={fillFor(county[metric], metric)}
                    fillRule="evenodd"
                    stroke={highlighted ? "#FFE1B0" : "#1B3742"}
                    strokeWidth={highlighted ? 2.9 : 1}
                    strokeLinejoin="round"
                    tabIndex={0}
                    role="button"
                    aria-label={`${county.name} County, ${formatValue(county[metric], metric)}`}
                    aria-pressed={county.name === selected}
                    className="cursor-pointer outline-none focus-visible:stroke-white"
                    onMouseEnter={() => setHovered(county.name)}
                    onMouseLeave={() => setHovered(null)}
                    onFocus={() => setHovered(county.name)}
                    onBlur={() => setHovered(null)}
                    onClick={() => setSelected(county.name)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        setSelected(county.name);
                      }
                    }}
                  />
                );
              })}
            </svg>

            <div className="min-w-0 rounded-xl border border-[#3B5B67] bg-[#1B3A46] px-2.5 py-3 sm:px-3">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-[#E0B77B]">
                {hovered ? "Preview county" : "Selected county"}
              </p>
              <p className="mt-2 break-words font-serif text-lg leading-6 sm:text-xl">{preview?.name ?? "California"}</p>
              <p className="mt-2 break-words text-base font-semibold tabular-nums text-white sm:text-lg">
                {formatValue(preview?.[metric] ?? null, metric)}
              </p>
              <p className="mt-2 text-[11px] leading-4 text-[#AEC6CB]">
                {metricDescription}
              </p>
              <label htmlFor="civicintel-hero-county" className="mt-4 block text-[10px] text-[#AFC8CB]">
                Jump to county
              </label>
              <select
                id="civicintel-hero-county"
                className="mt-1 w-full rounded-md border border-[#66828B] bg-[#14303B] px-1 py-2 text-xs text-white focus:outline focus:outline-2 focus:outline-[#E0B77B]"
                value={selected}
                onChange={(event) => { setSelected(event.target.value); setHovered(null); }}
              >
                {counties.map((county) => (
                  <option key={county.name} value={county.name}>{county.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-[10px] text-[#BED1D3]" aria-label="Color legend from lower to higher indicator values">
            <span>Lower</span>
            {COLORS.map((color) => (
              <span key={color} className="h-2.5 min-w-0 flex-1 rounded-sm" style={{ backgroundColor: color }} />
            ))}
            <span>Higher</span>
          </div>
          <p className="mt-3 text-[11px] leading-5 text-[#9FB8BD]">
            {metric === "pm25"
              ? "PM2.5: 2022–2024 modeled estimates; wildfire-smoke days excluded."
              : "County aggregates of tract percentiles; not official county rankings."}
          </p>
        </>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#35535D] pt-3 text-[11px]">
        <span className="text-[#A9C0C5]">Pollution indicators ≠ monetary costs</span>
        <a href="/pollution" className="font-semibold text-[#E0B77B] underline-offset-4 hover:underline">
          Explore data & methods ↗
        </a>
      </div>
    </div>
  );
}
