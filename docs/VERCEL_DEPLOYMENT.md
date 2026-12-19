# Vercel Deployment Guide (Prepared — Not Deployed)

> **Status:** This project is **prepared for Vercel**. It has **not** been deployed yet, HTTPS is **not** active yet, and the response headers in `vercel.json` have **not** been verified live.

---

## 1. Configuration Summary ([vercel.json](../vercel.json))

- **`$schema`:** `https://openapi.vercel.sh/vercel.json` (IDE validation & autocomplete)
- **`framework`:** `"vite"` (explicitly matches Vercel's Vite preset)
- **`buildCommand`:** `"npm run build"` (runs `tsc -b && vite build`)
- **`outputDirectory`:** `"dist"`
- **SPA Fallback Rewrite:** **Intentionally omitted.** Step 1 inspection confirmed this app uses React state (`activePanel`) with **no** `react-router`, `history.pushState`, or path-based routing. Omitting a catch-all rewrite avoids masking real `404`s and avoids breaking relative `./assets/*` paths on nested URLs.
- **Asset paths (`vite.config.ts`):** `base: './'` serves `./favicon.svg`, `./assets/index-*.js`, and `./assets/index-*.css` cleanly from the root of a Vercel domain.
- **`.gitignore`:** Updated to include `.vercel` so local link metadata is never committed.

---

## 2. Security Headers Configured (`source: "/(.*)"`)

| Header | Value | Notes |
| --- | --- | --- |
| `X-Content-Type-Options` | `nosniff` | Prevents MIME sniffing |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Limits referrer sent to Google Fonts |
| `X-Frame-Options` | `DENY` | Clickjacking protection |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), bluetooth=(), accelerometer=(), gyroscope=(), magnetometer=()` | Disables only unused APIs (does not restrict Web Audio/autoplay or fullscreen) |
| `Content-Security-Policy-Report-Only` | `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests` | Starts in **Report-Only** mode so you can verify zero violations in DevTools before enforcing |

> Note: `Strict-Transport-Security` (HSTS) is handled cautiously — Vercel automatically serves valid HTTPS and redirects HTTP → HTTPS once deployed; review [HTTPS_HEADERS.md](./HTTPS_HEADERS.md) before adding custom HSTS rules or switching CSP from Report-Only to enforced mode.

---

## 3. Manual Steps When You Are Ready to Deploy

1. Push the project to a Git repository (GitHub, GitLab, or Bitbucket).
2. In the Vercel dashboard, click **Add New → Project** and import your repository.
3. Confirm Vercel detects:
   - Framework Preset: **Vite**
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. No environment variables are required (Firebase is disabled / placeholder only).
5. Click **Deploy**.

---

## 4. Post-Deployment Verification Checklist

Run **after** your first real Vercel deploy:
- [ ] Confirm `http://` redirects cleanly to `https://` with a valid certificate.
- [ ] Check live HTTP response headers (`curl -I https://<your-app>.vercel.app`) to verify all 5 headers in `vercel.json` appear.
- [ ] Open Browser DevTools → Console and confirm zero CSP Report-Only warnings and zero mixed-content errors across the main island, all 8 expanded features, and all 6 Arcade games.
- [ ] Verify Google Fonts (`Baloo 2`, `Nunito`) and all lazy-loaded `./assets/*.js` chunks load with HTTP `200`.
- [ ] Verify `localStorage` persistence works across page reloads.
- [ ] Once zero Report-Only violations are confirmed, optionally rename `Content-Security-Policy-Report-Only` to `Content-Security-Policy` to enforce it.

---

## 5. Vercel Documentation References Used
- Project Configuration (`vercel.json`, `$schema`, `buildCommand`, `outputDirectory`, `headers`, `framework`): `https://vercel.com/docs/projects/project-configuration`
- Vite on Vercel: `https://vercel.com/docs/frameworks/frontend/vite`
