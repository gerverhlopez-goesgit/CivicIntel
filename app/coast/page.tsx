import type { Metadata } from "next";
import CivicAtlas from "./CivicAtlas";

export const metadata: Metadata = {
  title: { absolute: "California’s Changing Coast | CivicIntel" },
  description:
    "Compare past shoreline changes at Ocean Beach, San Francisco’s spending on coastal protection and five local sea level scenarios through 2100.",
};

export default function CoastPage() {
  return <CivicAtlas />;
}
