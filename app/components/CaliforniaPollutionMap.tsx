"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type Position = [number, number];
type Polygon = Position[][];
type MultiPolygon = Position[][][];

type County = {
  name: string;
  fips: string;
  geometry: { type: "Polygon" | "MultiPolygon"; coordinates: Polygon | MultiPolygon };
  pm25: number | null;
  pollutionPercentile: number | null;
  pmTracts: number;
  burdenTracts: number;
};
type PollutionResponse = {
  counties: County[];
  meta: {
    source: string;
    timePeriod: string;
    calculation: string;
    caveat: string;
    sourceTractRows: number;
  };
};
type Metric = "pm25" | "pollutionPercentile";

const COLORS = ["#A3D4C2", "#80BFB4", "#54A99E", "#DDB77D", "#D58D67"];
const NO_DATA = "#35505A";
const PM_BINS = [6.5, 8, 9.5, 11];
const BURDEN_BINS = [20, 40, 60, 80];

// Fixed projection for California, intentionally independent of external map libraries.
function xy([lon, lat]: Position): string {
  return `${((lon + 124.85) * 47 + 56).toFixed(1)},${((42.25 - lat) * 60 + 36).toFixed(1)}`;
}

function polygonToPath(rings: Polygon): string {
  return rings
    .filter((ring) => ring.length >= 3)
    .map((ring) => `M${ring.map(xy).join("L")}Z`)
    .join(" ");
}

function countyPath(county: County): string {
  if (county.geometry.type === "Polygon") {
    return polygonToPath(county.geometry.coordinates as Polygon);
  }
  return (county.geometry.coordinates as MultiPolygon).map(polygonToPath).join(" ");
}

function colorFor(value: number | null, metric: Metric): string {
  if (value === null) return NO_DATA;
  const bins = metric === "pm25" ? PM_BINS : BURDEN_BINS;
  const index = bins.findIndex((threshold) => value < threshold);
  return COLORS[index < 0 ? 4 : index];
}

function readout(value: number | null, metric: Metric): string {
  if (value === null) return "No comparable data";
  return metric === "pm25" ? `${value.toFixed(2)} µg/m³` : `${value.toFixed(1)} / 100`;
}

export default function CaliforniaPollutionMap() {
  const [data, setData] = useState<PollutionResponse | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [requestNumber, setRequestNumber] = useState(0);
  const [metric, setMetric] = useState<Metric>("pm25");
  const [selected, setSelected] = useState("Alameda");
  const [hovered, setHovered] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    fetch("/api/california-pollution", { signal: controller.signal })
      .then(async (response) => {
        const body = await response.json();
        if (!response.ok) throw new Error(body.detail || body.error || "Unable to load the map");
        if (!Array.isArray(body.counties) || body.counties.length !== 58) {
          throw new Error("The map did not receive all 58 California counties.");
        }
        setData(body as PollutionResponse);
      })
      .catch((err: unknown) => {
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err.message : "Unable to load official data");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [requestNumber]);

  const counties = data?.counties ?? [];
  const lookup = useMemo(() => new Map(counties.map((county) => [county.name, county])), [counties]);
  const displayCounty = lookup.get(hovered ?? selected) ?? lookup.get(selected);
  const metricLabel = metric === "pm25" ? "Estimated non-wildfire PM2.5" : "Average tract pollution-burden percentile";
  const ranked = useMemo(() => [...counties].filter((county) => county[metric] !== null)
    .sort((a, b) => (b[metric] ?? -1) - (a[metric] ?? -1)).slice(0, 5), [counties, metric]);
  const selectCounty = useCallback((name: string) => setSelected(name), []);

  return (
    <div className="rounded-[1.75rem] border border-[#35515C] bg-[#112A35] p-4 text-white shadow-2xl shadow-black/20 sm:p-6 lg:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#35515C] pb-5">
        <div className="max-w-xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E4BC83]">California pollution explorer · Phase 1</p>
          <h2 className="mt-2 font-serif text-2xl sm:text-3xl">What does the data reveal?</h2>
          <p className="mt-2 text-sm leading-6 text-[#BED1D4]">Select a county, switch indicators, and inspect the measured and modeled evidence behind the map.</p>
        </div>
        <div className="flex flex-wrap gap-2" aria-label="Map indicator">
          <button type="button" onClick={() => setMetric("pm25")} aria-pressed={metric === "pm25"} className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${metric === "pm25" ? "border-[#E4BC83] bg-[#E4BC83] text-[#10232D]" : "border-[#54737D] text-[#DFE9E9] hover:border-[#E4BC83]"}`}>
            PM2.5
          </button>
          <button type="button" onClick={() => setMetric("pollutionPercentile")} aria-pressed={metric === "pollutionPercentile"} className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${metric === "pollutionPercentile" ? "border-[#E4BC83] bg-[#E4BC83] text-[#10232D]" : "border-[#54737D] text-[#DFE9E9] hover:border-[#E4BC83]"}`}>
            Pollution burden
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex min-h-[28rem] flex-col items-center justify-center gap-3 text-center" role="status">
          <span className="h-9 w-9 animate-spin rounded-full border-2 border-[#65838B] border-t-[#E4BC83]" />
          <p className="text-sm text-[#D7E4E3]">Loading California's official environmental data…</p>
          <p className="max-w-xs text-xs text-[#98B5BA]">The first request may take longer because the datasets are processed on the server.</p>
        </div>
      ) : error ? (
        <div role="alert" className="my-6 rounded-xl border border-[#9A685E] bg-[#392B30] p-6">
          <h3 className="text-lg font-semibold text-[#F6D0C5]">The live map data could not load.</h3>
          <p className="mt-2 text-sm text-[#E9D7D2]">{error}</p>
          <p className="mt-2 text-sm text-[#E9D7D2]">No substitute or invented values are displayed. Confirm your internet connection and the two official services.</p>
          <button type="button" className="mt-4 rounded-full bg-[#E4BC83] px-5 py-2.5 text-sm font-semibold text-[#10232D]" onClick={() => setRequestNumber((n) => n + 1)}>Try again</button>
        </div>
      ) : data ? (
        <div className="grid gap-5 pt-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(260px,0.75fr)]">
          <div className="min-w-0">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#E4BC83]">{metricLabel}</p>
                <p className="mt-1 text-xs text-[#91AFB5]">{metric === "pm25" ? "µg/m³ · 2022–2024 · wildfire days excluded" : "Population-weighted mean of tract percentiles · not a county percentile"}</p>
              </div>
              <span className="text-xs text-[#91AFB5]">Select a county</span>
            </div>
            <svg viewBox="0 0 630 705" role="img" aria-label="Interactive choropleth map of California's 58 counties" className="mx-auto block w-full max-w-[570px] select-none">
              <defs>
                <radialGradient id="civicintel-map-glow"><stop offset="0" stopColor="#3C7375" stopOpacity=".20" /><stop offset="1" stopColor="#112A35" stopOpacity="0" /></radialGradient>
              </defs>
              <ellipse cx="325" cy="338" rx="305" ry="350" fill="url(#civicintel-map-glow)" />
              {counties.map((county) => {
                const isHighlighted = county.name === selected || county.name === hovered;
                return (
                  <path
                    key={county.fips || county.name}
                    d={countyPath(county)}
                    fill={colorFor(county[metric], metric)}
                    fillRule="evenodd"
                    stroke={isHighlighted ? "#F7D5A1" : "#17323C"}
                    strokeWidth={isHighlighted ? 3 : 0.9}
                    strokeLinejoin="round"
                    className="cursor-pointer transition-colors duration-150 outline-none focus-visible:stroke-[#FFFFFF]"
                    tabIndex={0}
                    role="button"
                    aria-label={`${county.name} County: ${readout(county[metric], metric)}`}
                    aria-pressed={selected === county.name}
                    onMouseEnter={() => setHovered(county.name)}
                    onMouseLeave={() => setHovered(null)}
                    onFocus={() => setHovered(county.name)}
                    onBlur={() => setHovered(null)}
                    onClick={() => selectCounty(county.name)}
                    onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectCounty(county.name); } }}
                  />
                );
              })}
              <text x="25" y="685" fill="#799DA4" fontSize="12" letterSpacing="2">CALIFORNIA · 58 COUNTIES</text>
            </svg>
            <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-2 text-[11px] text-[#C1D2D5]" aria-label="Map legend">
              <span>Lower</span>
              {COLORS.map((color, i) => <span key={i} title={metric === "pm25" ? `PM2.5 category ${i + 1}` : `Burden category ${i + 1}`} className="h-3.5 w-8 rounded-sm" style={{ backgroundColor: color }} />)}
              <span>Higher</span>
              <span className="ml-auto text-[#8FAEB5]">{metric === "pm25" ? "Bins: <6.5 · 8 · 9.5 · 11 · ≥11 µg/m³" : "Bins: <20 · 40 · 60 · 80 · ≥80 / 100"}</span>
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-4">
            <div className="rounded-2xl border border-[#405E67] bg-[#1B3945] p-5">
              <label htmlFor="ci-county" className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-[#9CB9BE]">Inspect a county</label>
              <select id="ci-county" className="mt-2 w-full rounded-lg border border-[#5D7A83] bg-[#18323D] p-3 text-sm font-semibold text-white outline-none focus:border-[#E4BC83]" value={selected} onChange={(e) => selectCounty(e.target.value)}>
                {counties.map((county) => <option key={county.name} value={county.name}>{county.name} County</option>)}
              </select>
              <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-[#E4BC83]">{displayCounty?.name ?? selected} County</p>
              <p className="mt-2 font-serif text-4xl tabular-nums">{readout(displayCounty?.[metric] ?? null, metric)}</p>
              <p className="mt-3 text-sm leading-6 text-[#B7CDCF]">{metric === "pm25" ? "Estimated long-run fine-particle concentration aggregated from the county's census tracts." : "Population-weighted average of statewide tract pollution-burden percentiles; not an official county ranking."}</p>
              <p className="mt-4 border-t border-[#44606A] pt-3 text-xs text-[#93B3BA]">{metric === "pm25" ? displayCounty?.pmTracts : displayCounty?.burdenTracts} contributing census tracts with usable values</p>
            </div>
            <div className="rounded-2xl border border-[#405E67] bg-[#17323D] p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#9CB9BE]">Five highest county summaries</p>
              <div className="mt-3 space-y-1">
                {ranked.map((county, i) => <button type="button" key={county.name} onClick={() => selectCounty(county.name)} className={`flex w-full items-center justify-between gap-3 rounded-lg px-2 py-2 text-left text-sm transition hover:bg-white/10 ${selected === county.name ? "bg-white/10" : ""}`}>
                  <span><span className="mr-2 text-[#E4BC83]">{String(i + 1).padStart(2, "0")}</span>{county.name}</span>
                  <span className="whitespace-nowrap text-xs tabular-nums text-[#BFD2D4]">{readout(county[metric], metric)}</span>
                </button>)}
              </div>
              <p className="mt-3 text-xs leading-5 text-[#92ABB2]">Exploratory aggregated comparisons. County averages can conceal substantial variation across neighborhoods.</p>
            </div>
            <div className="rounded-2xl border border-dashed border-[#607B83] bg-[#142D38] p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#E4BC83]">Economic costs</p>
              <p className="mt-2 text-lg font-medium">Not yet modeled</p>
              <p className="mt-2 text-xs leading-5 text-[#ABC1C5]">A concentration or percentile is not a dollar loss. Economic estimates require a defined emissions-reduction scenario and a health-impact valuation model.</p>
            </div>
          </div>
        </div>
      ) : null}
      <div className="mt-6 border-t border-[#35515C] pt-5 text-xs leading-6 text-[#99B5BB]">
        <p><strong className="text-[#DDE8E7]">Method:</strong> County results are CivicIntel population-weighted summaries of CalEnviroScreen 5.0 census-tract indicators, using 2024 population estimates. CalEnviroScreen is not a real-time air monitor. The PM2.5 data represent 2022–2024 and exclude identified wildfire-smoke days. The pollution-burden layer averages tract statewide percentiles, not dollar costs or official county percentiles.</p>
        <p className="mt-2">Sources: <a className="underline decoration-[#66828B] underline-offset-4 hover:text-[#E4BC83]" target="_blank" rel="noreferrer" href="https://publish.data.ca.gov/dataset/calenviroscreen-5-0">California OEHHA · CalEnviroScreen 5.0</a> · <a className="underline decoration-[#66828B] underline-offset-4 hover:text-[#E4BC83]" target="_blank" rel="noreferrer" href="https://publish.data.ca.gov/dataset/california-county-boundaries-and-identifiers">California geographic boundary data</a>.</p>
      </div>
    </div>
  );
}
