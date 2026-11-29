# D3V3NDRA Classes — Browser QA and Redesign Pack

This is a **test runner**, not a claim that a live test has already passed. The requested Vercel domain was unreachable from the ChatGPT runtime on November 29, 2026, so no real production screenshots or performance scores are included. Running this pack on a network/browser that can access the site will produce them.

## What is in this kit

- `test_live_site.py` — Playwright + Chromium screenshots at **320, 375, 768, 1024 and 1440 CSS pixels**, light/dark coverage, sign-in route capture, mobile menu screenshot, keyword navigation tests, empty admissions validation, FAQ behaviour, reduced motion, accessibility-tree snapshot, missing images, overflow candidates, screenfuls/page length and browser console errors. Produces `audit-data.json`, `AUTOMATED_RESULTS.md`, and PNG screenshots.
- `run_lighthouse.sh` — reproducible Lighthouse **mobile and desktop** measurements (requires Node.js, npm, Chrome and working network).
- `DESIGN_AUDIT_AND_REDESIGN_BRIEF.md` — implementation-specific recommendations, wireframes, design tokens, library options and a prioritized roadmap.
- `manual_screenreader_checklist.md` — specific NVDA / VoiceOver / TalkBack tests. A browser accessibility tree is not equivalent to running assistive technology.

## 1 — Run browser interactions and screenshots

On Windows, macOS or Linux:

```bash
python -m pip install --upgrade playwright
python -m playwright install chromium
python test_live_site.py --url https://d3v3ndra-classes.vercel.app/ --output my-audit
```

If the website is only available on your machine, first run the actual application, then:

```bash
python test_live_site.py --url http://localhost:3000/ --output my-local-audit
```

To run with a locally installed Chrome binary:

```bash
python test_live_site.py --chromium /usr/bin/chromium --url http://localhost:3000/
```

**Outputs:**

```
my-audit/
  AUTOMATED_RESULTS.md
  audit-data.json
  accessibility-tree-summary.json
  screenshots/
    mobile-320-light-viewport.png
    mobile-320-light-full-page.png
    mobile-375-light-viewport.png
    mobile-375-light-full-page.png
    mobile-375-dark-viewport.png
    mobile-375-dark-full-page.png
    tablet-768-light-viewport.png
    tablet-768-light-full-page.png
    laptop-1024-light-viewport.png
    laptop-1024-light-full-page.png
    desktop-1440-light-viewport.png
    desktop-1440-light-full-page.png
    desktop-1440-dark-viewport.png
    desktop-1440-dark-full-page.png
    signin-desktop.png
    mobile-navigation-open.png
    mobile-reduced-motion.png
```

Some additional screenshot names appear only when related route-specific steps succeed.

The script does **not** submit a complete admissions enquiry or sign in with credentials. This avoids creating fake leads or touching actual student data. It safely tests client-side empty-form validation and visual sign-in states. Manual authorized testing is still needed for actual backend success scenarios.

## 2 — Run Lighthouse for mobile and desktop

With Node.js and npm installed, from a terminal with Internet access:

**Linux/macOS/Git Bash:**

```bash
bash run_lighthouse.sh https://d3v3ndra-classes.vercel.app/ lighthouse-results
```

**Windows PowerShell:**

```powershell
mkdir lighthouse-results
npx --yes lighthouse https://d3v3ndra-classes.vercel.app/ --output=html --output=json --output-path=./lighthouse-results/mobile --only-categories=performance,accessibility,best-practices,seo --chrome-flags="--headless"
npx --yes lighthouse https://d3v3ndra-classes.vercel.app/ --preset=desktop --output=html --output=json --output-path=./lighthouse-results/desktop --only-categories=performance,accessibility,best-practices,seo --chrome-flags="--headless"
```

Open `mobile.report.html` and `desktop.report.html` in the generated directory. The scoring categories are Performance, Accessibility, Best Practices and SEO. **Lighthouse no longer has a PWA category**; test its installability, manifest and offline behavior separately.

## 3 — Measure real-user Core Web Vitals

1. Visit [PageSpeed Insights](https://pagespeed.web.dev/), enter the production URL and compare **mobile** and **desktop**. Distinguish *field data from Chrome UX Report (CrUX)* from Lighthouse synthetic *lab data*.
2. If field data is unavailable due to insufficient traffic, use `web-vitals` RUM in your app and collect enough visits over time. A one-off script cannot determine 75th-percentile field metrics.
3. Targets: **LCP ≤2.5 s**, **INP ≤200 ms**, **CLS ≤0.1**, measured at the 75th percentile of page views, separately for mobile and desktop.

Example real-user monitor, for deployment inside the app only after configuring an approved, privacy-aware analytics endpoint:

```ts
import { onCLS, onINP, onLCP } from 'web-vitals';
const report = (metric: { name: string; value: number; id: string }) => {
  // Send aggregated/consent-compliant metric data to your analytics service.
  console.info(metric.name, metric.value, metric.id);
};
onCLS(report);
onINP(report);
onLCP(report);
```

## 4 — Real screen-reader tests still require assistive technology

Use `manual_screenreader_checklist.md`; choose **NVDA + Chrome on Windows** and **TalkBack + Chrome on Android** where available, optionally VoiceOver + Safari on Apple devices. Do not interpret the automated Chromium accessibility tree as audible screen-reader output.

## 5 — Investigate failed navigation

If the output reports `unavailable`, check whether the Vercel URL is accessible from the device, private, behind deployment protection, assigned to a different deployment, or whether the server is not running. The script does not silently switch to unrelated sites or fabricate screenshots. Check `audit-data.json` for the exact error.

## 6 — Safety

The source repository reportedly includes seeded personal records and default passwords. **Do not reuse real credentials in this test kit, copy account data into screenshots, or share any authenticated student screenshots publicly.** Run on an isolated preview environment with synthetic accounts when testing successful sign-in and portal workflows.
