import type { Metadata } from "next";
import CivicAtlas from "./coast/CivicAtlas";
import CoastalCosts from "./coast/CoastalCosts";

const title = "CivicIntel | California’s Changing Coast";
const description =
  "Compare Ocean Beach project costs and sea level scenarios, view shoreline surveys and cameras, and explore who pays when a coast changes.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/" },
  openGraph: {
    title,
    description,
    url: "/",
    siteName: "Civic Intelligence Lab",
    type: "website",
    locale: "en_US",
  },
  twitter: { title, description, card: "summary_large_image" },
};

export default function Home() {
  return (
    <CivicAtlas>
      <CoastalCosts />
    </CivicAtlas>
  );
}
