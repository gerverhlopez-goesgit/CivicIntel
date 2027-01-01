// Values in millions of nominal US dollars. All spending is cumulative.
// Compare reports individually. A forecast includes costs already incurred.
const base = "https://www.sfpuc.gov/sites/default/files/documents/";
export const reports = [
  {
    label: "Dec 2025",
    date: "2025-12-31",
    spent: 33.3,
    budget: 209.59,
    forecast: 252.91,
    url: base + "WWE-CIP_QuarterlyReport-FY25-26_Q2.pdf#page=46",
  },
  {
    label: "Mar 2026",
    date: "2026-03-31",
    spent: 34.4,
    budget: 209.6,
    forecast: 252.9,
    url: base + "WWE-CIP-Q3-FY25-26.pdf#page=45",
  },
  {
    label: "Jun 2026",
    date: "2026-06-30",
    spent: 35.6,
    budget: 209.6,
    forecast: 252.9,
    url: base + "WWE-CIP-Q4-FY25-26.pdf#page=44",
  },
];
export const sources = {
  project: "https://www.sfpuc.gov/construction-contracts/construction-projects/oceanbeach",
  erosion: "https://pubs.usgs.gov/of/2007/1217/of2007-1217.pdf#page=27",
  surveys:
    "https://www.usgs.gov/data/shoreline-data-ocean-beach-san-francisco-california-2004-2021",
  levels:
    "https://opc.ca.gov/wp-content/uploads/2024/05/California-Sea-Level-Rise-Guidance-2024-508.pdf#page=88",
};
export const years = [2030, 2040, 2050, 2060, 2070, 2080, 2090, 2100];
// CA Ocean Protection Council 2024, Appendix 2, Table 6, San Francisco.
// Median relative sea level in feet, compared with 2000. No interpolation for displayed values.
export const scenarios = [
  { label: "Low", levels: [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0] },
  { label: "Intermediate-low", levels: [0.4, 0.5, 0.6, 0.8, 1.0, 1.2, 1.4, 1.6] },
  { label: "Intermediate", levels: [0.4, 0.6, 0.8, 1.1, 1.4, 1.8, 2.4, 3.1] },
  { label: "Intermediate-high", levels: [0.4, 0.7, 1.0, 1.5, 2.2, 3.0, 3.8, 4.8] },
  { label: "High", levels: [0.4, 0.8, 1.3, 2.0, 2.9, 4.1, 5.3, 6.5] },
];
export const reaches = [
  { name: "North end", reach: "1", rate: 2.1 },
  { name: "South end", reach: "5 and 6", rate: -1.1 },
];
export const coastCSV =
  [
    ["Place", "Measure", "Period or year", "Value", "Unit", "Source"],
    ...reaches.map((t) => [
      "Ocean Beach reach " + t.reach,
      "Mean high water line change (positive seaward)",
      "1997-98 and 2004-06 surveys",
      t.rate,
      "metres per year",
      sources.erosion,
    ]),
    ...reports.flatMap((r) => [
      [
        "Ocean Beach project 10015554",
        "Cumulative expenditures",
        r.date,
        r.spent,
        "USD millions",
        r.url,
      ],
      ["Ocean Beach project 10015554", "Approved budget", r.date, r.budget, "USD millions", r.url],
      ["Ocean Beach project 10015554", "Forecast total", r.date, r.forecast, "USD millions", r.url],
    ]),
    ...scenarios.flatMap((sc) =>
      years.map((year, j) => [
        "San Francisco",
        sc.label + " scenario median",
        year,
        sc.levels[j].toFixed(1),
        "feet above 2000",
        sources.levels,
      ]),
    ),
  ]
    .map((row) => row.join(","))
    .join("\r\n") + "\r\n";
