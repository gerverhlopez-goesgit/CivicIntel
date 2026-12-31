import { coastCSV } from "../coastData";
export function GET() {
  return new Response(coastCSV, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="CivicIntel_Ocean_Beach.csv"',
    },
  });
}
