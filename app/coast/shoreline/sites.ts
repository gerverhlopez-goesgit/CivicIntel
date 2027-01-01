export const assessment = "https://pubs.usgs.gov/of/2006/1219/of2006-1219.pdf";
export const oceanReport = "https://pubs.usgs.gov/of/2007/1217/of2007-1217.pdf#page=25";
export const sites = [
  {
    slug: "big-lagoon",
    name: "Big Lagoon Beach",
    short: "Big Lagoon",
    county: "Humboldt",
    where: "About 3 km north of Patrick’s Point",
    local: -2.6,
    mean: 0.4,
    region: "Klamath",
    early: "1955–1964",
    late: "2002",
    table: "9A",
    note: "The shoreline moved inland here. Across the wider Klamath region, the average moved slightly toward the ocean.",
    question: "What would moving an entrance cost?",
    records:
      "Compare the cost of repairing an access path with the cost of moving it inland. Check the dates of closures and count how many visitors would need a detour.",
  },
  {
    slug: "ten-mile",
    name: "Ten Mile Beach",
    short: "Ten Mile",
    county: "Mendocino",
    where: "North side of the Ten Mile River mouth",
    local: 3.3,
    mean: 0,
    region: "Navarro",
    early: "1957–1968",
    late: "2002",
    table: "9A",
    note: "The regional average rounded to zero. Roughly half the measured shoreline moved inland while the other half moved seaward.",
    question: "Would a wider beach improve access?",
    records:
      "Check which paths reach the sand and when the river blocks them. Compare visitor counts before and after changes to those paths.",
  },
  {
    slug: "ocean",
    name: "Ocean Beach",
    short: "Ocean Beach",
    county: "San Francisco",
    where: "Largest measured retreat along the beach",
    local: -49.4,
    mean: 2.7,
    region: "Ocean Beach",
    early: "Apr 1998",
    late: "Apr 2006",
    table: "Ch. 2, p. 14",
    note: "The shoreline advanced on average, yet one section retreated nearly 50 meters. The study found erosion near Sloat Boulevard and gains farther north.",
    question: "Which stretch of road needs attention?",
    records:
      "Compare repeated surveys beside the road with the dates and locations of repairs. The beachwide average can hide a problem at a single block.",
  },
  {
    slug: "twin-lakes",
    name: "Twin Lakes Beach",
    short: "Twin Lakes",
    county: "Santa Cruz",
    where: "About 300 m east of Santa Cruz Harbor",
    local: 1.8,
    mean: -0.6,
    region: "Monterey Bay",
    early: "1945–1952",
    late: "1998",
    table: "9B",
    note: "This stretch gained sand as the wider region retreated. USGS identified sand placed near the beach during harbor dredging as a likely contributor.",
    question: "What does reusing dredged sand cost?",
    records:
      "Separate the cost of clearing the harbor from the extra cost of testing, moving and placing suitable sand on the beach.",
  },
  {
    slug: "guadalupe",
    name: "Guadalupe Dunes",
    short: "Guadalupe",
    county: "San Luis Obispo",
    where: "Southern end of the Pismo dune system",
    local: -6.7,
    mean: -0.6,
    region: "Santa Barbara North",
    early: "1976",
    late: "1998",
    table: "9B",
    note: "The study’s steepest short-term retreat was here. The dune crest can move independently of the water’s edge.",
    question: "Where could a trail be moved?",
    records:
      "Map the trail and the dune edge separately. Estimate construction and maintenance costs for each route and check which habitats it would cross.",
  },
  {
    slug: "huntington",
    name: "Huntington State Beach",
    short: "Huntington",
    county: "Orange",
    where: "About 600 m north of the jetty",
    local: 2.8,
    mean: 0.5,
    region: "San Pedro",
    early: "1971–1974",
    late: "1998",
    table: "9C",
    note: "The shoreline advanced faster here than in the region as a whole. USGS describes how adding sand influenced beaches along this stretch of coast.",
    question: "Who paid to add sand?",
    records:
      "Check project contracts for sand volumes and costs. Separate local, state and federal contributions before estimating the share residents paid.",
  },
  {
    slug: "mission",
    name: "Mission Beach",
    short: "Mission Beach",
    county: "San Diego",
    where: "Mission Beach Park, north of the Mission Bay jetty",
    local: -3.6,
    mean: -0.8,
    region: "San Diego",
    early: "1972",
    late: "1998",
    table: "9C",
    note: "At this spot the shoreline retreated 4.5 times as fast as the San Diego regional average. The two surveys can’t tell us which winters accounted for the change.",
    question: "Would a narrower beach hurt businesses?",
    records:
      "Compare beach visits and nearby sales on days with similar weather and tides. Check whether visitors moved to another beach before counting a loss for the city.",
  },
] as const;
export type Site = (typeof sites)[number];
export const total = (site: Site) => site.slug === "ocean";
export const unit = (site: Site) => (total(site) ? "m" : "m/yr");
export const source = (site: Site) =>
  site.slug === "ocean"
    ? oceanReport
    : assessment + "#page=" + ({ "9A": 41, "9B": 52, "9C": 66 } as const)[site.table];
export const sign = (n: number) => (n > 0 ? "+" : n < 0 ? "−" : "") + Math.abs(n).toFixed(1);
export function csv() {
  const rows = [
    [
      "site",
      "county",
      "location",
      "measure",
      "local_value",
      "unit",
      "comparison_area",
      "area_mean",
      "earlier_survey_window",
      "later_survey_window",
      "reference",
      "source",
    ],
    ...sites.map((t) => [
      t.name,
      t.county,
      t.where,
      total(t) ? "maximum local retreat, total" : "regional extreme, short-term endpoint rate",
      t.local,
      unit(t),
      t.region,
      t.mean,
      t.early,
      t.late,
      t.table,
      source(t),
    ]),
  ];
  return (
    rows
      .map((row) => row.map((cell) => '"' + String(cell).replaceAll('"', '""') + '"').join(","))
      .join("\r\n") + "\r\n"
  );
}
