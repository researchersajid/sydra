import type { Metadata } from "next";
import { Suspense } from "react";
import PlaygroundClient from "@/components/PlaygroundClient";
export const metadata: Metadata = {
  title: "Sydra Playground — run Sydra code in your browser",
  description: "Run real Sydra code in your browser: the actual Sydra engine in safe mode, with an editor and output. No install needed.",
};
export default function Page() {
  return <Suspense><PlaygroundClient /></Suspense>;
}
