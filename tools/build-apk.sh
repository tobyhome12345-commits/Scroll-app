#!/usr/bin/env bash
# Builds a signed APK and raises the version. Usage: tools/build-apk.sh [new version name]
set -euo pipefail
cd "$(dirname "$0")/.."
SIGN="${DONTSCROLL_SIGNING:-$HOME/.dontscroll-signing}"
[ -f "$SIGN/signing.properties" ] || { echo "No signing key in $SIGN. Put the original key there: a new key can't update the installed app."; exit 1; }
export ANDROID_HOME="${ANDROID_HOME:-/opt/android-sdk}"
[ -d node_modules ] || npm ci
[ "${NO_BUMP:-}" ] || node -e '
  const fs=require("fs"),v=JSON.parse(fs.readFileSync("version.json"));v.code++;
  const p=v.name.split(".");p[2]=+p[2]+1;v.name=process.argv[1]||p.join(".");
  fs.writeFileSync("version.json",`{ "code": ${v.code}, "name": "${v.name}" }\n`)' "${1:-}"
npx cap sync android >/dev/null
GRADLE="${GRADLE:-android/gradlew}"
"$GRADLE" -p android :app:assembleRelease -q
mkdir -p dist download && cp android/app/build/outputs/apk/release/app-release.apk dist/dont-scroll.apk
cp dist/dont-scroll.apk download/dont-scroll.apk   # the README links to this one
echo "dist/dont-scroll.apk  $(cat version.json)"
