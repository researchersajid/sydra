import type { Metadata } from "next";
import { page } from "@/lib/ui";
import DownloadClient, { DownloadFooter, DownloadHeading } from "@/components/DownloadClient";

export const metadata: Metadata = {
  title: "Download Sydra — free, open source",
  description: "Download Sydra for Windows, Linux or macOS: one-line install, standalone executable (no Python needed) or the 147 KB source zip with engine, REPL, examples and packages. By Md. Sajedur Rahman.",
};

export default function Page() {
  return (
    <main className={page}>
      <DownloadHeading />
      <DownloadClient />
      <DownloadFooter />
    </main>
  );
}
