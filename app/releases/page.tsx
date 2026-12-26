import type { Metadata } from "next";
import ReleasesClient from "@/components/ReleasesClient";

export const metadata: Metadata = {
  title: "Sydra releases — changelog and previous versions",
  description:
    "Every Sydra release with written notes: current version, what changed, and previous versions kept downloadable. Sydra is a free, open-source language by Md. Sajedur Rahman.",
};

export default function Page() {
  return <ReleasesClient />;
}
