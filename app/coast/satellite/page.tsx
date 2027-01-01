import type { Metadata } from "next";
import Satellite from "./Satellite";

const title = "California coast from space";
const description =
  "Compare Sentinel-2 images and land cover labels at Ocean Beach, Fort Funston, Sharp Park and Linda Mar. Explore how tides affect what you see.";
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/coast/satellite" },
  openGraph: { title, description, url: "/coast/satellite" },
  twitter: { title, description },
};
export default function SatellitePage() {
  return <Satellite />;
}
