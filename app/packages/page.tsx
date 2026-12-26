import type { Metadata } from "next";
import PackagesClient from "@/components/PackagesClient";

export const metadata: Metadata = {
  title: "Packages — Sydra",
  description: "Sydra packages in one place, like pub.dev for Dart: SydraPandas, SydraNumPy and SydraJSON. Install uv-style with sydra add sydrapandas, then import sydrapandas as pd. Built-in libraries need no install.",
};

export default function Page() {
  return <PackagesClient />;
}
