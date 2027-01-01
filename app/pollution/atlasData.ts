import snapshot from "../coast/county-snapshot.json";

export const layers = {
  pm25: {
    label: "PM2.5", unit: "µg/m³", digits: 2, bins: [6.5, 8, 9.5, 11],
    colors: ["#d6e6fc", "#96bff3", "#5788da", "#2b54aa", "#1e3a8a"],
    title: "Fine particles in the air",
    note: "Average PM2.5 concentration in 2022–2024, excluding days flagged for wildfire smoke.",
  },
  pollutionPercentile: {
    label: "Pollution burden", unit: "Mean percentile", digits: 1, bins: [20, 40, 60, 80],
    colors: ["#dcf3e6", "#a9ddbf", "#60b18a", "#32805c", "#1b4332"],
    title: "Pollution burden",
    note: "Average of neighborhood pollution percentiles across several exposures and environmental effects. This is not a county rank.",
  },
};

export type Metric = keyof typeof layers;
export type County = { name: string; pm25: number; pollutionPercentile: number };
export type Slot = "A" | "B";
export const saved = snapshot.counties;
export const source = snapshot.source;
export const retrieved = snapshot.retrieved;

// Keep the last complete snapshot if the endpoint returns an incomplete or malformed set.
// Match by name, never by the order of the features in the geometry file.
export function parse(data: unknown): County[] {
  if (!data || typeof data !== "object" || !("counties" in data) ||
      !Array.isArray(data.counties) || data.counties.length !== saved.length) {
    throw Error("Incomplete response");
  }
  const byName = new Map(data.counties.map(c => [c?.name, c]));
  return saved.map(({ name }) => {
    const row = byName.get(name);
    if (!Number.isFinite(row?.pm25) || row.pm25 < 0 || row.pm25 > 200 ||
        !Number.isFinite(row.pollutionPercentile) || row.pollutionPercentile < 0 ||
        row.pollutionPercentile > 100) throw Error("Missing or invalid estimate");
    return { name, pm25: row.pm25, pollutionPercentile: row.pollutionPercentile };
  });
}
export function format(n: number, key: Metric) {
  const digits = layers[key].digits;
  return (Math.round(n * 10 ** digits) / 10 ** digits).toFixed(digits);
}
export function median(rows: County[], key: Metric) {
  const sorted = rows.map(c => c[key]).sort((a, b) => a - b);
  const i = Math.floor(sorted.length / 2);
  const factor = 10 ** layers[key].digits;
  return (Math.round(sorted[i] * factor) + Math.round(sorted[sorted.length - i - 1] * factor)) / (2 * factor);
}
export function color(n: number, key: Metric) {
  const { bins, colors } = layers[key];
  return colors[bins.filter(b => n >= b).length];
}
export function download(rows: County[], fromApi: boolean) {
  const text = [
    "county,pm25_2022_2024_ug_per_m3_smoke_days_excluded,pollution_burden_mean_tract_percentile,weight,source,version,source_url",
    ...rows.map(c => [c.name, format(c.pm25, "pm25"), format(c.pollutionPercentile, "pollutionPercentile"),
      "ACS2024Pop", "OEHHA CalEnviroScreen 5.0 via Civic Intelligence Lab",
      fromApi ? "County API" : "Snapshot " + retrieved, source].join(",")),
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "CIL-California-Pollution-58-counties.csv";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
}
