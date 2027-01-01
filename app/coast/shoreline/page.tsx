import type { Metadata } from "next";
import { coastCard } from "../../brandCards";
import Shoreline from "./Shoreline";
const title = "How far has the shoreline moved?";
const description =
  "Explore historical shoreline change at seven California beaches from Humboldt County to San Diego. Compare local measurements with the wider coast.";
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/coast/shoreline" },
  openGraph: {
    title,
    description,
    images: [coastCard],
    siteName: "Civic Intelligence Lab",
    url: "/coast/shoreline",
  },
  twitter: { title, description, card: "summary_large_image", images: [coastCard] },
};
export default function Page() {
  return <Shoreline />;
}
