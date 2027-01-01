import type { Metadata } from "next";
import { coastCard } from "../../brandCards";
import Surveys from "./Surveys";

const title = "Ocean Beach historical surveys";
const description =
  "Compare shoreline changes at Ocean Beach, try a tide experiment and explore survey dates along the San Francisco coast.";
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/coast/surveys" },
  openGraph: {
    title,
    description,
    images: [coastCard],
    siteName: "Civic Intelligence Lab",
    url: "/coast/surveys",
  },
  twitter: { title, description, card: "summary_large_image", images: [coastCard] },
};

export default function SurveyPage() {
  return <Surveys />;
}
