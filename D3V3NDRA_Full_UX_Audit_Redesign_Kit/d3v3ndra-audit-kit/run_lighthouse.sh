#!/usr/bin/env bash
# Run on your own machine/network; the audit runner does not submit admissions or touch account data.
set -euo pipefail
URL="${1:-https://d3v3ndra-classes.vercel.app/}"
DEST="${2:-d3v3ndra-lighthouse-results}"
mkdir -p "$DEST"
# Lighthouse versions since removal of the PWA category score Performance/A11y/Best-Practices/SEO.
# PWA manifest + service-worker checks should be done separately in Chrome DevTools.
FLAGS='--headless --no-sandbox'
echo "Mobile Lighthouse for $URL"
npx --yes lighthouse "$URL" \
  --output=html --output=json --output-path="$DEST/mobile" \
  --only-categories=performance,accessibility,best-practices,seo \
  --chrome-flags="$FLAGS"
echo "Desktop Lighthouse for $URL"
npx --yes lighthouse "$URL" \
  --preset=desktop \
  --output=html --output=json --output-path="$DEST/desktop" \
  --only-categories=performance,accessibility,best-practices,seo \
  --chrome-flags="$FLAGS"
echo "Reports written to $DEST (mobile.report.html and desktop.report.html)"
