import type { Metadata } from "next";
import Link from "next/link";
import { page } from "@/lib/ui";
import DownloadClient from "@/components/DownloadClient";

export const metadata: Metadata = {
  title: "Download Sydra — free, open source",
  description: "Download Sydra for Windows, Linux or macOS: one-line install, standalone executable (no Python needed) or the 147 KB source zip with engine, REPL, examples and packages. By Md. Sajedur Rahman.",
};

export default function Page() {
  return (
    <main className={page}>
      <h1 className="my-[0.4em] text-[2.4rem] max-[700px]:text-[1.9rem] leading-[1.08] font-extrabold tracking-[-0.03em]">Download Sydra</h1>
      <p className="text-muted">Free and open source (MIT). Install it properly and use everything — interpreter, REPL, compiler, SydraPandas/NumPy/JSON. Your system is shown first; every option stays available.</p>
      <DownloadClient />
      <p className="relative z-[1] text-muted [&+p]:mt-3">Step-by-step install commands for every OS are on the <Link href="/#install">homepage install section</Link>. Want to look before installing? Open the <Link href="/playground">playground</Link> or read the <Link href="/tutorial">tutorial</Link>.</p>
    </main>
  );
}
