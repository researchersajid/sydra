import type { Metadata } from "next";
import { chapters } from "@/lib/data";
import TutorialClient from "@/components/TutorialClient";
export const metadata: Metadata = {
  title: "Sydra Tutorial — learn chapter by chapter",
  description: "Learn the Sydra programming language chapter by chapter: variables, null safety, loops, functions, lists, classes and error handling, with runnable examples.",
};
export default function Page() {
  return (
    <main className="page wide">
      <h1>Sydra Tutorial</h1>
      <p className="muted pagedead">
        Chapter by chapter, with examples that run exactly as shown. Every example opens in the playground so you can change it and run it yourself.
      </p>
      <TutorialClient chapters={chapters} />
    </main>
  );
}
