"use client";
import { useEffect, useState } from "react";

export type VisitorOS = "windows" | "linux" | "macos" | "mobile" | "other";
export type VisitorArch = "x64" | "arm64" | "x86" | "arm" | "unknown";

export interface VisitorSystem {
  os: VisitorOS;
  arch: VisitorArch;
  /** e.g. "Windows · 64-bit (x64)" */
  label: string;
}

const OS_LABEL: Record<VisitorOS, string> = {
  windows: "Windows",
  linux: "Linux",
  macos: "macOS",
  mobile: "Mobile",
  other: "your system",
};
const ARCH_LABEL: Record<VisitorArch, string> = {
  x64: "64-bit (x64)",
  arm64: "ARM64",
  x86: "32-bit (x86)",
  arm: "ARM (32-bit)",
  unknown: "architecture unknown",
};

function archFromHint(hint: string): VisitorArch {
  if (/arm64|aarch64/.test(hint)) return "arm64";
  if (/armv|armhf|\barm\b/.test(hint)) return "arm";
  if (/x86_64|amd64|win64|wow64|x64/.test(hint)) return "x64";
  if (/i[3-6]86|\bx86\b/.test(hint)) return "x86";
  return "unknown";
}

/** Detect visitor OS + architecture after mount (null until known, so
 *  SSR/first paint shows the sensible default, nothing flashes blank).
 *  Uses userAgentData high-entropy architecture/bitness when available,
 *  UA/platform parsing as fallback. */
export function useVisitorSystem(): VisitorSystem | null {
  const [sys, setSys] = useState<VisitorSystem | null>(null);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const uaData = (navigator as Navigator & {
        userAgentData?: {
          platform?: string;
          getHighEntropyValues?: (hints: string[]) => Promise<{ architecture?: string; bitness?: string; platform?: string }>;
        };
      }).userAgentData;
      let arch: VisitorArch = "unknown";
      let platformHint = uaData?.platform ?? "";
      try {
        const hi = await uaData?.getHighEntropyValues?.(["architecture", "bitness", "platform"]);
        if (hi) {
          platformHint = hi.platform ?? platformHint;
          const a = (hi.architecture ?? "").toLowerCase();
          if (a === "arm" && hi.bitness === "64") arch = "arm64";
          else if (a === "arm") arch = "arm";
          else if (a === "x86" && hi.bitness === "64") arch = "x64";
          else if (a === "x86") arch = "x86";
        }
      } catch { /* high-entropy hints unavailable */ }
      const hint = `${platformHint} ${navigator.platform ?? ""} ${navigator.userAgent ?? ""}`.toLowerCase();
      if (arch === "unknown") arch = archFromHint(hint);
      // Apple Silicon / modern Macs report Intel in UA; leave unknown rather than guess.
      // Mobile first: phones/tablets get the playground, not a desktop OS.
      const os: VisitorOS = /android|iphone|ipad|ipod|mobile|tablet/.test(hint)
        ? "mobile"
        : /win/.test(hint)
          ? "windows"
          : /mac/.test(hint)
            ? "macos"
            : /linux|x11|cros/.test(hint)
              ? "linux"
              : "other";
      if (!cancelled) setSys({ os, arch, label: os === "mobile" ? "Mobile phone / tablet" : `${OS_LABEL[os]} · ${ARCH_LABEL[arch]}` });
    })();
    return () => { cancelled = true; };
  }, []);
  return sys;
}

/** Back-compat: OS only. */
export function useVisitorOS(): VisitorOS | null {
  return useVisitorSystem()?.os ?? null;
}

export const WINDOWS_EXE =
  "https://github.com/researchersajid/sydra/releases/latest/download/SydraSetup.exe";

/** True when we have no native build for this arch (ARM / 32-bit):
 *  source zip + honest note, never a faked build. */
export function needsSource(sys: VisitorSystem | null): boolean {
  return !!sys && sys.os !== "mobile" && (sys.arch === "arm64" || sys.arch === "arm" || sys.arch === "x86") && sys.os !== "macos";
}

/** Direct download for the detected OS/arch (hero / closing CTA).
 *  Detection logic unchanged; only the label language follows the
 *  EN/বাংলা switch, so a Linux visitor still gets the Linux build
 *  first and a Windows visitor the Windows installer. */
export function downloadFor(sys: VisitorSystem | null, lang: "en" | "bn" = "en"): { href: string; label: string; download: boolean } {
  const bn = lang === "bn";
  if (needsSource(sys)) {
    return { href: "/sydra-source.zip", label: bn ? `⬇ সোর্স ডাউনলোড (${ARCH_LABEL[sys!.arch]})` : `⬇ Download source (${ARCH_LABEL[sys!.arch]})`, download: true };
  }
  if (sys?.os === "mobile") {
    return { href: "/playground", label: bn ? "▶ প্লেগ্রাউন্ডে Sydra চালিয়ে দেখুন" : "▶ Try Sydra in the Playground", download: false };
  }
  switch (sys?.os) {
    case "windows":
      return { href: WINDOWS_EXE, label: sys.arch === "x64" ? (bn ? "⬇ Windows-এর জন্য ডাউনলোড (64-bit)" : "⬇ Download for Windows (64-bit)") : (bn ? "⬇ Windows-এর জন্য ডাউনলোড" : "⬇ Download for Windows"), download: false };
    case "linux":
      return { href: "/sydra-linux-x86_64.tar.gz", label: bn ? "⬇ Linux-এর জন্য ডাউনলোড (x86_64)" : "⬇ Download for Linux (x86_64)", download: true };
    case "macos":
      return { href: "/sydra-source.zip", label: bn ? "⬇ macOS-এর জন্য ডাউনলোড" : "⬇ Download for macOS", download: true };
    default:
      return { href: "/sydra-source.zip", label: bn ? "⬇ ডাউনলোড ও ইনস্টল" : "⬇ Download & Install", download: true };
  }
}
