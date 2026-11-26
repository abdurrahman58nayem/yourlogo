#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
if ! command -v java >/dev/null 2>&1; then
  echo "Java (JDK 21) is required. Install Android Studio or a JDK 21 and retry." >&2
  exit 1
fi
npm run build
npx cap sync android
(cd android && ./gradlew assembleDebug)
mkdir -p public/downloads
cp android/app/build/outputs/apk/debug/app-debug.apk public/downloads/amar-hishab.apk
npm run build
echo "APK ready at: $ROOT/public/downloads/amar-hishab.apk"
echo "Website ready in: $ROOT/dist (deploy this build to Vercel to publish the download page)."
