#!/bin/sh
# Sydra one-line installer for Linux and macOS.
#
#   curl -fsSL https://sydra-lang.vercel.app/install.sh | sh
#
# Linux x86_64: downloads the standalone executable (no Python needed).
# macOS: downloads the source zip (needs Python 3) — no native Mac
# binary yet, and this path is untested on a real Mac.
# Either way the download's SHA-256 checksum is verified before
# installing to ~/.local/bin and adding it to your PATH.
# Open a NEW terminal afterwards:
#   sydra --version
set -eu

BASE="https://sydra-lang.vercel.app"
OS=$(uname -s)
ARCH=$(uname -m)

case "$OS-$ARCH" in
  Linux-x86_64|Linux-amd64)
    FILE="sydra-linux-x86_64.tar.gz"
    SHA256="5f4433640ce12cbb0a66c48e0ddc8569804cf8acb0822c390f06fa0d95e5d02e"
    ;;
  Darwin-*)
    FILE="sydra-source.zip"
    SHA256="c72dcb495842202e1d30db4d615a7235077482cf6e9dc18d637dbf26dc01d383"
    if ! command -v python3 >/dev/null 2>&1; then
      echo "ERROR: Python 3 is required on macOS (no native Mac binary yet)." >&2
      echo "Install Python 3 from https://www.python.org/downloads/ and re-run." >&2
      exit 1
    fi
    ;;
  *)
    echo "ERROR: no one-line install for $OS $ARCH yet." >&2
    echo "Use the downloads page: $BASE/download" >&2
    exit 1
    ;;
esac

TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT INT TERM

echo "Downloading Sydra 0.1.0 from sydra-lang.vercel.app ..."
if command -v curl >/dev/null 2>&1; then
  curl -fL --progress-bar "$BASE/$FILE" -o "$TMP/$FILE"
elif command -v wget >/dev/null 2>&1; then
  wget -O "$TMP/$FILE" "$BASE/$FILE"
else
  echo "ERROR: curl or wget is required." >&2
  exit 1
fi

echo "Verifying checksum ..."
if command -v sha256sum >/dev/null 2>&1; then
  echo "$SHA256  $TMP/$FILE" | sha256sum -c - >/dev/null
elif command -v shasum >/dev/null 2>&1; then
  echo "$SHA256  $TMP/$FILE" | shasum -a 256 -c - >/dev/null
else
  echo "ERROR: no sha256 tool found; refusing to install unverified download." >&2
  exit 1
fi
echo "Checksum OK."

if [ "$OS" = "Darwin" ]; then
  unzip -q "$TMP/$FILE" -d "$TMP"
  sh "$TMP/sydra/install.sh"
else
  tar -xzf "$TMP/$FILE" -C "$TMP"
  sh "$TMP/sydra-linux-x86_64/install.sh"
fi
