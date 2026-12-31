import { NextResponse } from "next/server";

/**
 * CivicIntel: California pollution explorer — Phase 1.
 * Data are fetched directly from California's official public datasets.
 * This endpoint derives county-level exploratory summaries from 2022–2024
 * CalEnviroScreen 5.0 tract estimates. It does NOT estimate monetary costs.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CES_URL =
  "https://publish.data.ca.gov/dataset/72b28c84-ceac-4886-9f71-d422470d2223/resource/c4e277e0-cf23-4a8f-b07e-c8544c5d3d2b/download/calenviroscreen50_070126.csv";
const GEOGRAPHY_URL =
  "https://services.gis.ca.gov/arcgis/rest/services/Boundaries/CA_Counties/MapServer/0/query?where=1%3D1&outFields=County%2CPOLYGON_NM%2CFIPS&returnGeometry=true&outSR=4326&maxAllowableOffset=0.012&geometryPrecision=3&f=geojson";

interface PointGeometry {
  type: "Polygon" | "MultiPolygon";
  coordinates: number[][][] | number[][][][];
}
interface RawFeature {
  type: "Feature";
  properties: Record<string, unknown>;
  geometry: PointGeometry;
}
interface GeoFeatureCollection {
  type: "FeatureCollection";
  features: RawFeature[];
  error?: { message?: string };
}

type Bucket = {
  pmWeightedSum: number;
  pmWeight: number;
  pmTracts: number;
  burdenWeightedSum: number;
  burdenWeight: number;
  burdenTracts: number;
};

function normalizedCounty(input: unknown): string {
  return String(input ?? "")
    .replace(/\s+(County|City and County)$/i, "")
    .replace(/^County of\s+/i, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z]/g, "");
}

function toNumber(value: string | undefined): number | null {
  if (!value || !value.trim()) return null;
  const n = Number(value.replace(/,/g, ""));
  return Number.isFinite(n) ? n : null;
}

/** Stream CSV fields into a row handler without retaining 9,000 x 90 cells. */
function scanCsv(csv: string, onRow: (row: string[]) => void) {
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < csv.length; i++) {
    const c = csv[i];
    if (c === '"') {
      if (quoted && csv[i + 1] === '"') {
        cell += '"';
        i++;
      } else {
        quoted = !quoted;
      }
    } else if (!quoted && (c === "," || c === "\n" || c === "\r")) {
      row.push(cell);
      cell = "";
      if (c !== ",") {
        if (row.length > 1) onRow(row);
        row = [];
        if (c === "\r" && csv[i + 1] === "\n") i++;
      }
    } else {
      cell += c;
    }
  }
  row.push(cell);
  if (row.length > 1) onRow(row);
}

function summarizeTracts(csv: string) {
  const byCounty = new Map<string, Bucket>();
  let indices: { county: number; pm: number; pop: number; burden: number } | null = null;
  let tractRows = 0;

  scanCsv(csv, (cells) => {
    if (!indices) {
      const header = cells.map((s) => s.trim().replace(/^\uFEFF/, ""));
      const index = (key: string) => header.indexOf(key);
      indices = {
        county: index("county"),
        pm: index("pm"),
        pop: index("ACS2024Pop"),
        burden: index("PollutionP"),
      };
      if (Object.values(indices).some((i) => i < 0)) {
        throw new Error("The official CalEnviroScreen file changed its expected column names.");
      }
      return;
    }
    const { county, pm, pop, burden } = indices;
    const key = normalizedCounty(cells[county]);
    if (!key) return;
    tractRows++;
    const people = toNumber(cells[pop]);
    // A tract without valid population has no weight in this analysis.
    if (people === null || people <= 0) return;
    const bucket = byCounty.get(key) ?? {
      pmWeightedSum: 0, pmWeight: 0, pmTracts: 0,
      burdenWeightedSum: 0, burdenWeight: 0, burdenTracts: 0,
    };
    const pmValue = toNumber(cells[pm]);
    if (pmValue !== null && pmValue >= 0 && pmValue <= 200) {
      bucket.pmWeightedSum += pmValue * people;
      bucket.pmWeight += people;
      bucket.pmTracts++;
    }
    const burdenValue = toNumber(cells[burden]);
    if (burdenValue !== null && burdenValue >= 0 && burdenValue <= 100) {
      bucket.burdenWeightedSum += burdenValue * people;
      bucket.burdenWeight += people;
      bucket.burdenTracts++;
    }
    byCounty.set(key, bucket);
  });
  if (tractRows < 5000) throw new Error("CalEnviroScreen returned an unexpectedly small dataset.");
  return { byCounty, tractRows };
}

async function fetchOfficial(url: string) {
  const response = await fetch(url, {
    next: { revalidate: url === CES_URL ? 0 : 60 * 60 * 24 * 7 },
    headers: { Accept: url.endsWith("csv") ? "text/csv" : "application/geo+json, application/json" },
    signal: AbortSignal.timeout(25000),
  });
  if (!response.ok) throw new Error(`Official data service returned HTTP ${response.status}`);
  return response;
}

export async function GET() {
  try {
    const [cesResponse, geoResponse] = await Promise.all([
      fetchOfficial(CES_URL),
      fetchOfficial(GEOGRAPHY_URL),
    ]);
    const [csv, geometry] = await Promise.all([
      cesResponse.text(),
      geoResponse.json() as Promise<GeoFeatureCollection>,
    ]);
    if (geometry.error || geometry.type !== "FeatureCollection" || !Array.isArray(geometry.features)) {
      throw new Error(geometry.error?.message ?? "California county boundaries were not returned as GeoJSON.");
    }
    const { byCounty, tractRows } = summarizeTracts(csv);
    const counties = geometry.features
      .filter((feature) => feature?.geometry && ["Polygon", "MultiPolygon"].includes(feature.geometry.type))
      .map((feature) => {
        const name = String(feature.properties.County ?? feature.properties.POLYGON_NM ?? "Unknown")
          .replace(/\s+County$/i, "");
        const bucket = byCounty.get(normalizedCounty(name));
        return {
          name,
          fips: String(feature.properties.FIPS ?? ""),
          geometry: feature.geometry,
          pm25: bucket?.pmWeight ? Math.round((bucket.pmWeightedSum / bucket.pmWeight) * 100) / 100 : null,
          pollutionPercentile: bucket?.burdenWeight ? Math.round((bucket.burdenWeightedSum / bucket.burdenWeight) * 10) / 10 : null,
          pmTracts: bucket?.pmTracts ?? 0,
          burdenTracts: bucket?.burdenTracts ?? 0,
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name));
    if (counties.length !== 58) {
      throw new Error(`Expected 58 California counties; the official boundary service returned ${counties.length}.`);
    }
    if (counties.filter((c) => c.pm25 !== null).length < 50) {
      throw new Error("Most county PM2.5 summaries are missing. Check county naming and source fields.");
    }
    return NextResponse.json(
      {
        counties,
        meta: {
          source: "CalEnviroScreen 5.0, California OEHHA (released July 2026)",
          timePeriod: "2022–2024, wildfire-smoke days excluded",
          geographicUnit: "County aggregation of census tract estimates",
          calculation: "Population-weighted average of tract PM2.5 using ACS2024Pop; population-weighted average of tract statewide pollution-burden percentiles",
          caveat: "Exploratory county aggregations computed by CivicIntel; not official county scores, live air quality, health impacts, or monetary cost estimates.",
          sourceTractRows: tractRows,
          sourceUrls: { ces: CES_URL, boundaries: GEOGRAPHY_URL },
        },
      },
      { headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" } },
    );
  } catch (error) {
    const details = error instanceof Error ? error.message : "Unknown data issue";
    console.error("CivicIntel California Pollution Explorer:", details);
    return NextResponse.json(
      { error: "The official California data services could not be loaded.", detail: details },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
