#!/bin/sh
# Sydra one-line installer for 64-bit Linux (no Python needed).
#
#   curl -fsSL https://sydra-lang.vercel.app/install.sh | sh
#
# Downloads the standalone Sydra executable from the official site,
# verifies its SHA-256 checksum, installs it to ~/.local/bin and
# adds that folder to your PATH. Open a NEW terminal afterwards:
#   sydra --version
set -eu

URL="https://sydra-lang.vercel.app/sydra-linux-x86_64.tar.gz"
SHA256="5f4433640ce12cbb0a66c48e0ddc8569804cf8acb0822c390f06fa0d95e5d02e"

case "$(uname -s)-$(uname -m)" in
  Linux-x86_64|Linux-amd64) ;;
  *)
    echo "ERROR: this installer is for 64-bit Linux (x86_64) only." >&2
    echo "Your system: $(uname -s) $(uname -m). Use the source zip instead:" >&2
    echo "  https://sydra-lang.vercel.app/download" >&2
    exit 1
    ;;
esac

TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT INT TERM

echo "Downloading Sydra 0.1.0 from sydra-lang.vercel.app ..."
if command -v curl >/dev/null 2>&1; then
  curl -fL --progress-bar "$URL" -o "$TMP/sydra.tar.gz"
elif command -v wget >/dev/null 2>&1; then
  wget -O "$TMP/sydra.tar.gz" "$URL"
else
  echo "ERROR: curl or wget is required." >&2
  exit 1
fi

echo "Verifying checksum ..."
if command -v sha256sum >/dev/null 2>&1; then
  echo "$SHA256  $TMP/sydra.tar.gz" | sha256sum -c - >/dev/null
elif command -v shasum >/dev/null 2>&1; then
  echo "$SHA256  $TMP/sydra.tar.gz" | shasum -a 256 -c - >/dev/null
else
  echo "ERROR: sha256sum not found; refusing to install unverified download." >&2
  exit 1
fi
echo "Checksum OK."

tar -xzf "$TMP/sydra.tar.gz" -C "$TMP"
sh "$TMP/sydra-linux-x86_64/install.sh"
