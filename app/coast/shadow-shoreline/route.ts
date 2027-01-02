import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Prerender the full-screen study once. Its canvas and controls own their DOM.
export const dynamic = "force-static";

export async function GET() {
  const file = join(process.cwd(), "app/coast/shadow-shoreline/study.html");
  return new Response(await readFile(file, "utf8"), {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
