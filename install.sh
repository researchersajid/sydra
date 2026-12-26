#!/bin/sh
# Sydra installer for Linux and macOS.
#
# Run it from the folder you extracted:
#   ./install.sh            install for your user only (~/.local/bin)
#   ./install.sh --system   install for everyone (/usr/local/bin, uses sudo)
#
# After installing, open a NEW terminal and check:
#   sydra --version
#   sydra run examples/hello.syd
#   sydra repl
#
# Works with both downloads:
#   - the standalone executable (sydra-linux-x86_64.tar.gz): installs the
#     ready-made `sydra` program, no Python needed;
#   - the source zip (sydra-source.zip): installs sydra.py + packages and
#     a small launcher, needs Python 3.
set -eu

SYSTEM=0
if [ "${1:-}" = "--system" ]; then
    SYSTEM=1
elif [ -n "${1:-}" ]; then
    echo "Usage: ./install.sh [--system]" >&2
    exit 1
fi

HERE=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)

if [ "$SYSTEM" = 1 ]; then
    BIN_DIR=/usr/local/bin
    SHARE_DIR=/usr/local/share/sydra
    SUDO=""
    if [ ! -w "$BIN_DIR" ]; then
        SUDO=sudo
    fi
else
    BIN_DIR="${SYDRA_INSTALL_DIR:-$HOME/.local/bin}"
    SHARE_DIR="$HOME/.local/share/sydra"
    SUDO=""
fi

echo "Installing Sydra to $BIN_DIR ..."
$SUDO mkdir -p "$BIN_DIR"

if [ -f "$HERE/sydra" ] && [ -x "$HERE/sydra" ] && ! head -c 2 "$HERE/sydra" | grep -q '#!'; then
    # Standalone executable (Linux tarball): copy it as-is.
    $SUDO cp "$HERE/sydra" "$BIN_DIR/sydra"
    $SUDO chmod +x "$BIN_DIR/sydra"
elif [ -f "$HERE/sydra.py" ]; then
    # Source install: engine + REPL + packages, plus a launcher.
    if ! command -v python3 >/dev/null 2>&1; then
        echo "ERROR: python3 not found. The source install needs Python 3." >&2
        echo "On Linux, the standalone executable download needs no Python." >&2
        exit 1
    fi
    $SUDO mkdir -p "$SHARE_DIR"
    $SUDO cp "$HERE/sydra.py" "$SHARE_DIR/sydra.py"
    [ -f "$HERE/sydra_repl.py" ] && $SUDO cp "$HERE/sydra_repl.py" "$SHARE_DIR/sydra_repl.py"
    [ -f "$HERE/sydra_pkg.py" ] && $SUDO cp "$HERE/sydra_pkg.py" "$SHARE_DIR/sydra_pkg.py"
    if [ -d "$HERE/packages" ]; then
        $SUDO rm -rf "$SHARE_DIR/packages"
        $SUDO cp -R "$HERE/packages" "$SHARE_DIR/packages"
    fi
    printf '#!/bin/sh\nexec python3 "%s/sydra.py" "$@"\n' "$SHARE_DIR" > /tmp/sydra-launcher.$$
    $SUDO cp /tmp/sydra-launcher.$$ "$BIN_DIR/sydra"
    rm -f /tmp/sydra-launcher.$$
    $SUDO chmod +x "$BIN_DIR/sydra"
else
    echo "ERROR: no sydra executable or sydra.py next to install.sh." >&2
    echo "Run this script from inside the extracted Sydra folder." >&2
    exit 1
fi

# Make sure the install folder is on PATH for future terminals.
case ":$PATH:" in
    *":$BIN_DIR:"*)
        ON_PATH=1
        ;;
    *)
        ON_PATH=0
        if [ "$SYSTEM" = 0 ]; then
            for rc in "$HOME/.bashrc" "$HOME/.zshrc"; do
                if [ -f "$rc" ] && ! grep -q "$BIN_DIR" "$rc"; then
                    printf '\n# Sydra\nexport PATH="%s:$PATH"\n' "$BIN_DIR" >> "$rc"
                    echo "Added $BIN_DIR to PATH in $rc"
                fi
            done
        fi
        ;;
esac

echo ""
echo "Installed. Verifying:"
"$BIN_DIR/sydra" --version
echo ""
if [ "$ON_PATH" = 0 ]; then
    echo "Open a NEW terminal (so PATH updates), then check from anywhere:"
else
    echo "Check from anywhere:"
fi
echo "    sydra --version"
echo "    sydra repl"
echo ""
echo "To uninstall: rm \"$BIN_DIR/sydra\""
