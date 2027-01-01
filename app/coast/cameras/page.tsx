import type { Metadata } from "next";
import CameraAtlas from "./CameraAtlas";

export const metadata: Metadata = {
  title: "California coastal cameras",
  description:
    "Find coastal views from Crescent City to San Diego. Check who runs each camera, what it shows and whether a replay is available.",
  alternates: { canonical: "/coast/cameras" },
};
export default function CameraPage() {
  return <CameraAtlas />;
}
