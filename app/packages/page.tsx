import type { Metadata } from "next";
import PackagesClient from "@/components/PackagesClient";

export const metadata: Metadata = {
  title: "Packages — Sydra",
  description: "10 Sydra packages and 2 frameworks, all published on PyPI: SydraPandas, SydraNumPy, SydraJSON, SydraWeb, SydraCLI and more. Install with pip install sydrapandas or uv add sydrapandas, then import sydrapandas as pd.",
};

export default function Page() {
  return <PackagesClient />;
}
