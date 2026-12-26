import type { Metadata } from "next";
import BenchmarksClient from "@/components/BenchmarksClient";

export const metadata: Metadata = {
  title: "Benchmarks — Sydra",
  description: "Measured Sydra benchmarks vs Python and Node.js: compiled Sydra beat Python in 7 of 8 sectors and Node in 5 of 8 (26 Dec 2026); interpreted Sydra is slower and that is shown too. Reproducible sources in the repo.",
};

export default function Page() {
  return <BenchmarksClient />;
}
