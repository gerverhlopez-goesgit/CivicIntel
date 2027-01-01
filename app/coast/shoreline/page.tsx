import type { Metadata } from "next";
import Shoreline from "./Shoreline";
const title = "How far has the shoreline moved?";
const description =
  "Explore historical shoreline change at seven California beaches from Humboldt County to San Diego. Compare local measurements with the wider coast.";
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/coast/shoreline" },
  openGraph: { title, description, url: "/coast/shoreline" },
  twitter: { title, description },
};
export default function Page() {
  return <Shoreline />;
}
