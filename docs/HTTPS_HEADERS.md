# Production HTTPS & Security Headers Guide

> **Status:** This project is **prepared for HTTPS** as a static site (`dist/`), **not currently published with HTTPS active**. Real HTTPS only takes effect after deployment on a host with a valid TLS/HTTPS certificate and enforced HTTP → HTTPS redirects.

This document is **host-neutral reference guidance**. No hosting provider has been assumed and no host-specific config file (`_headers`, `netlify.toml`, `vercel.json`, `firebase.json`, `wrangler.toml`, or GitHub workflows) has been added to the project.

---

## 1. Current External Runtime Dependencies

From Phase 1 inspection of `src/`, `public/`, `index.html`, and `dist/`:
- **Mixed content (`http://` network URLs):** None.
- **External scripts, images, audio, iframes, fetch/XHR, WebSockets, or analytics:** None.
- **Only external runtime requests:** Google Fonts (`https://fonts.googleapis.com` and `https://fonts.gstatic.com`) for `Baloo 2` and `Nunito`.
- **Vite `base`:** `./` (relative asset paths, works cleanly over HTTPS at site root or subpaths).
- **Secrets / credentials:** None present in the repository or built bundle.

---

## 2. Recommended Production HTTP Response Headers

Configure these headers on whichever static host you choose **after deployment on a host with a valid TLS certificate**:

| Header | Recommended Value | Purpose |
| --- | --- | --- |
| `Content-Security-Policy` | `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests` | Restricts scripts to `'self'`, permits Google Fonts and inline styles used for dynamic SVG/CSS transforms, blocks plugins/framing, and upgrades stray HTTP links. |
| `X-Content-Type-Options` | `nosniff` | Prevents browsers from MIME-sniffing responses. |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Limits referrer details sent to external origins (such as Google Fonts). |
| `X-Frame-Options` | `DENY` | Legacy clickjacking protection alongside CSP `frame-ancestors 'none'`. |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=(), payment=(), usb=()` | Explicitly disables unused browser hardware/payment APIs. |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` *(add only after confirming HTTPS works reliably)* | Tells browsers to use HTTPS for future visits. Test with a shorter `max-age=300` first if unsure about subdomains. |

> **Why `'unsafe-inline'` is in `style-src`:** Mochi's Little World uses React inline `style` attributes for dynamic animations, particle positions, garden progress bars, draggable Tiny Home furniture, and Arcade/Fishing gameplay positions. `script-src` remains strict (`'self'`), with no `'unsafe-inline'` or `'unsafe-eval'`.
>
> **Important:** `frame-ancestors`, `X-Frame-Options`, and `Strict-Transport-Security` must be delivered as real **HTTP response headers** — `<meta>` tags cannot enforce them.

---

## 3. Optional Future Hardening: Self-Hosting Fonts

If you ever choose to remove the Google Fonts dependency later:
- Moving `Baloo 2` and `Nunito` `.woff2` files into `public/fonts/` allows tightening CSP to:
  `style-src 'self' 'unsafe-inline'; font-src 'self';`
- Trade-off: adds ~100–250 kB to static assets and replaces Google's CDN caching/subsetting.
- *Not implemented here — Google Fonts remains unchanged.*

---

## 4. Rollout Caution for HSTS

Do **not** enable `preload` or a 1-year `max-age` on a domain until:
1. Valid HTTPS works on the apex domain and every subdomain you plan to keep under `includeSubDomains`.
2. HTTP → HTTPS redirects (`301`/`308`) are confirmed working.
3. All pages and lazy-loaded chunks load cleanly with zero browser console or CSP errors.

Recommended cautious rollout:
1. Start without HSTS, verify HTTPS and redirects.
2. Add `Strict-Transport-Security: max-age=300` and re-verify.
3. Increase to `max-age=31536000; includeSubDomains` once stable.

---

## 5. Generic Host Header Mapping Notes *(Reference Only)*

When you later choose a host, consult that provider's current documentation to apply the headers in Section 2 to all routes (`/*`):
- **Netlify / Cloudflare Pages:** typically configured in a `_headers` file placed in `public/`.
- **Vercel:** typically configured under `headers` in `vercel.json`.
- **Nginx / Caddy / Apache:** set via `add_header` / `header` directives in the HTTPS server block.
- **GitHub Pages:** does not support custom HTTP response headers directly (consider fronting with a CDN/proxy that supports response headers if HSTS/CSP headers are required).

*(Do not commit any host-specific config until you select your host.)*

---

## 6. Post-Deployment Verification Checklist

Run these checks **only after deployment on a host with a valid HTTPS certificate**:

- [ ] Visiting `http://<your-domain>` redirects cleanly (`301`/`308`) to `https://<your-domain>`.
- [ ] Browser shows a valid, trusted padlock/certificate (no expiry, hostname, or chain warnings).
- [ ] All response headers from Section 2 appear on the main document response (e.g., via browser DevTools → Network or `curl -I https://<your-domain>`).
- [ ] Browser console shows **zero** mixed-content warnings and **zero** CSP violations across:
  - Main island (day, sunset, night, rain, snow)
  - Magical Garden, Wardrobe, Tiny Creature Friends
  - Tiny Home, Fishing Pond, Dream World, Companion Adventures, Scrapbook, Arcade (all 6 games)
  - Google Fonts loading (`Baloo 2`, `Nunito`)
- [ ] Local persistence (`localStorage`) works normally across reloads.
- [ ] All lazy-loaded chunks (`./assets/*.js`, `./assets/*.css`, `./favicon.svg`) return HTTP `200`.

---

## 7. Vercel Configuration Added *(Prepared — Not Deployed)*

A starter [vercel.json](../vercel.json) and [VERCEL_DEPLOYMENT.md](./VERCEL_DEPLOYMENT.md) have been added to prepare this project for Vercel:
- Uses `framework: "vite"`, `buildCommand: "npm run build"`, `outputDirectory: "dist"`, and no catch-all SPA rewrite (no path-based router is used).
- Applies `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`, and `Content-Security-Policy-Report-Only` on `/(.*)`.
- Headers and HTTPS are **not active or verified live** until the project is actually deployed on Vercel. Switch `Content-Security-Policy-Report-Only` to `Content-Security-Policy` only after verifying zero violations post-deploy.
