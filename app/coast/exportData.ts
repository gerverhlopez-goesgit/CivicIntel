import snapshot from "./county-snapshot.json";

export const csv =
  [
    "County,PM2.5 (ug/m3 2022-2024),Mean pollution burden percentile (CalEnviroScreen 5.0)",
    ...snapshot.counties.map((row) => [row.name, row.pm25, row.pollutionPercentile].join(",")),
  ].join("\r\n") + "\r\n";
