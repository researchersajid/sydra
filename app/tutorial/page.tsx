import type { Metadata } from "next";
import { chapters } from "@/lib/data";
import TutorialClient from "@/components/TutorialClient";
import { page } from "@/lib/ui";
export const metadata: Metadata = {
  title: "Sydra Tutorial — learn chapter by chapter",
  description: "Learn the Sydra programming language chapter by chapter: variables, null safety, loops, functions, lists, classes and error handling, with runnable examples.",
};
export default function Page() {
  return (
    <main className={page}>
      <h1 className="my-[0.4em] text-[2.4rem] max-[700px]:text-[1.9rem] leading-[1.08] font-extrabold tracking-[-0.03em]">Sydra Tutorial</h1>
      <p className="mb-[26px] max-w-[78ch] text-[1.15rem] text-muted">
        Chapter by chapter, with examples that run exactly as shown. Every example opens in the playground so you can change it and run it yourself.
      </p>
      <TutorialClient chapters={chapters} />
    </main>
  );
}
