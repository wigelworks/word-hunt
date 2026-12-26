#!/usr/bin/env bash
# Starts Word hunt. Close the window or press Ctrl+C to stop it.
#
#   ./word-hunt.sh            play on this computer
#   ./word-hunt.sh ipad       install or update on an iPad, Android tablet or phone
#   ./word-hunt.sh shortcut   put two icons on the desktop to double-click
set -euo pipefail
cd "$(dirname "$(readlink -f "$0")")"
mode=${1:-play}
case $mode in android | tablet | phone) mode=ipad ;; esac
url=http://localhost:4173

# Keep a double-clicked window open long enough to read what went wrong.
trap 'status=$?; if [ $status -ne 0 ] && [ $status -ne 130 ] && [ -t 0 ]; then echo; read -rp "Something went wrong (see above). Press Enter to close. " _; fi' EXIT

if [ "$mode" = shortcut ]; then
  desktop=$(xdg-user-dir DESKTOP 2>/dev/null || echo "$HOME/Desktop")
  menu="$HOME/.local/share/applications"
  mkdir -p "$desktop" "$menu"
  for entry in "word-hunt|Word hunt|play" "word-hunt-ipad|Word hunt (iPad)|ipad"; do
    IFS='|' read -r file name argument <<<"$entry"
    cat >"$desktop/$file.desktop" <<END
[Desktop Entry]
Type=Application
Name=$name
Exec="$PWD/word-hunt.sh" $argument
Icon=$PWD/public/icons/icon-512.png
Terminal=true
END
    chmod +x "$desktop/$file.desktop"
    # GNOME only runs a desktop icon once it is marked as trusted.
    gio set "$desktop/$file.desktop" metadata::trusted true 2>/dev/null || true
    # Marking it trusted goes unnoticed, so touch it to make the desktop look again.
    touch "$desktop/$file.desktop"
    cp "$desktop/$file.desktop" "$menu/"
    echo "created $desktop/$file.desktop, also in the app menu"
  done
  exit 0
fi

case $mode in
  play | ipad) ;;
  *) echo "Unknown option '$mode'. Use: play, ipad or shortcut." >&2; exit 2 ;;
esac

# Node 24 or later. The one in ~/.local/opt is used if the system's is older.
[ -x "$HOME/.local/opt/node24/bin/node" ] && PATH="$HOME/.local/opt/node24/bin:$PATH"
if ! node -e 'process.exit(process.versions.node.split(".")[0] >= 24 ? 0 : 1)' 2>/dev/null; then
  echo "Node 24 or later is needed: https://nodejs.org" >&2
  exit 1
fi

# Already running (for example, double-clicked twice)?
# The iPad option serves the same port over https.
if curl -s -o /dev/null --max-time 2 "$url" || curl -sk -o /dev/null --max-time 2 https://localhost:4173; then
  if [ "$mode" = play ]; then
    echo "Word hunt is already running at $url"
    xdg-open "$url" >/dev/null 2>&1 || true
    exit 0
  fi
  echo "Word hunt is already running. Close its window first, then start the iPad option." >&2
  exit 1
fi

# First run only. A project-local cache avoids permission problems in ~/.npm.
if [ ! -d node_modules ]; then
  npm_config_cache="$PWD/.cache/npm" npm install --no-audit --no-fund
fi
if [ ! -f public/models/siglip/onnx/vision_model_quantized.onnx ] || [ ! -f public/ort/ort-wasm-simd-threaded.asyncify.wasm ]; then
  echo "Downloading the model, about 750 MB, once..."
  node scripts/fetch-models.mjs
fi

# Make the certificate, or renew it if this computer's address has changed.
address=$(hostname -I | cut -d' ' -f1)
if [ ! -f .cache/certs/server.pem ] || ! openssl x509 -in .cache/certs/server.pem -noout -checkip "$address" | grep -q 'does match'; then
  scripts/make-certificate.sh
fi

# Clips for the Hebrew voice, made on first run and after edits to src/speech.json.
if [ ! -f .cache/models/voice/michael.onnx ]; then node scripts/fetch-models.mjs; fi
node scripts/make-voice.mjs

echo "Building..."
node node_modules/vite/bin/vite.js build --logLevel warn

if [ "$mode" = ipad ]; then
  exec node scripts/ipad.mjs
fi

echo "Word hunt: $url"
export WORD_HUNT_LOCAL=yes
command -v google-chrome >/dev/null && export BROWSER=${BROWSER:-google-chrome}
exec node node_modules/vite/bin/vite.js preview --port 4173 --strictPort --open
