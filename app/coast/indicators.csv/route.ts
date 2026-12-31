import { csv } from "../exportData";

export function GET() {
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="CivicIntel_County_Indicators_2026-12-31.csv"',
      "Cache-Control": "public, max-age=3600",
    },
  });
}
