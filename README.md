# Fahmi Robbani — Portfolio

A single-page portfolio built with vanilla JavaScript, [Vite](https://vite.dev) and [three.js](https://threejs.org).

One 3D particle field runs behind the whole page and morphs as you scroll, one shape per section:

| # | Section | 3D shape | What you can do |
|---|---------|----------|-----------------|
| 0 | Intro | Sphere | Move the cursor to push particles away. Click or tap anywhere to send a shockwave. |
| 1 | Impact | Orbit rings | The statement lights up word by word as you scroll. Stats count up and tilt in 3D. |
| 2 | How I build | Five stacked layers | The section is pinned. Scrolling moves through the layers, and the active layer glows in 3D. Hover a layer name to light up its plane. |
| 3 | Experience | Double helix | Scrolling down moves a row of 3D-tilting cards sideways. |
| 4 | Toolkit | Spiral galaxy | Drag the tag sphere. Pick a tag or a group to highlight the others in it. |
| — | Marquee | — | Speeds up and skews with scroll velocity. |
| 5 | Projects | Rippled grid | Flip cards in 3D. They lean toward the cursor. |
| 6 | Contact | "FR" monogram | Hovering "Email me" sends a pulse through the letters. Copy the address with one click. |

The section accent color (mint, amber, violet, sky, lime, coral) moves with you: nav, buttons, cursor and particles all change together.

## Quick start

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build → dist/
npm run preview   # serve dist/ on http://localhost:4173
```

You need Node 20.19 or newer (`.nvmrc` pins 22).

## Editing content

All text is in **`src/content/profile.js`**: name, roles, stats, jobs, skills, projects, contact and the site URL. The HTML is generated from this file at build time, so you never edit markup to change content.

- **Domain:** set `site.url` (it's used for the canonical URL, Open Graph tags, `robots.txt` and `sitemap.xml`). Also update `public/.well-known/security.txt`.
- **Sections:** the `sections` array at the bottom sets the order and pairs each section with a 3D shape.
- **Accent colors:** `ACCENTS` in `src/sections/nav.js`, one per section.
- **Shape placement:** `POSES` in `src/webgl/shapes.js` (position, scale, rotation, spin, opacity), with separate desktop and mobile values.
- **Social preview:** replace `public/og-image.png` (1200×630).

## Project structure

```
fahmi-portfolio/
├── index.html                 # Shell. Head + body are injected at build time
├── vite.config.js
├── build/
│   ├── render-plugin.js       # Vite plugin: content → static HTML, emits _headers/robots/sitemap
│   └── security.js            # CSP + security headers (single source of truth)
├── public/                    # Copied as-is: favicon, manifest, og-image, security.txt
└── src/
    ├── main.js                # Boot: wires sections, effects, timeline, lazy 3D scene
    ├── content/profile.js     # ← all site content
    ├── templates/             # Build-time templates (auto-escaping html`` tag)
    ├── core/                  # Shared plumbing
    │   ├── loop.js            #   one requestAnimationFrame loop for everything
    │   ├── scroll.js          #   scroll state + section timeline (continuous "stage")
    │   ├── state.js           #   tiny shared state: how sections talk to the 3D scene
    │   ├── pointer.js, env.js, math.js
    ├── sections/              # One controller per section (hero, impact, architecture…)
    ├── effects/               # Reusable effects (split text, tilt, magnetic, cursor, tag sphere…)
    ├── webgl/
    │   ├── scene.js           # Renderer, camera, morph logic
    │   ├── shapes.js          # Point-cloud generators + poses
    │   └── shaders/           # GLSL vertex/fragment shaders
    ├── styles/                # tokens → base → layout → effects → sections/*
    └── assets/
```

**How the sections connect.** `core/scroll.js` turns the scroll position into one number, `state.stage`. It is a whole number (2) while a section is on screen and a fraction (2.4) while you scroll from one section to the next. The 3D scene morphs between two shapes on that fraction, the accent color blends on it, and the nav follows it. Sections that affect the scene (such as the architecture layers) write to `core/state.js`. No section imports another.

## Performance

- The HTML is prerendered, so text shows before any JS runs. The main bundle is about 6 kB gzipped.
- three.js and the scene (about 134 kB gzipped) load in a separate chunk *after* first paint, during browser idle time.
- The whole scene is one draw call: up to 14k GPU-morphed points (9k on low-power devices, 6k on phones).
- Everything runs in one rAF loop, which pauses when the tab is hidden. Off-screen effects skip their work.
- If the first ~2 seconds run slowly, the pixel ratio drops automatically.
- Fonts are self-hosted, Latin subset only (~90 kB).

## Accessibility

- Semantic landmarks, a skip link, and visible focus rings. Every interaction also works with the keyboard (layer buttons, group buttons, flip cards).
- Split-text effects keep the original text for screen readers (`aria-label`). Purely decorative parts (tag sphere, marquee, 3D canvas) are `aria-hidden`.
- `prefers-reduced-motion`: the 3D scene, counters, ticker, marquee, tilt and custom cursor are turned off, and every transition becomes instant.
- Without JavaScript the full content is still there. Pinned sections turn into normal lists.

## Security

- **Strict Content-Security-Policy.** Scripts, styles, fonts and images load only from your own domain. There are no inline scripts or styles, no third-party requests, no analytics and no CDNs. The policy lives in `build/security.js`.
- The build writes `dist/_headers` (Cloudflare Pages and Netlify apply it automatically) with CSP, HSTS, `X-Frame-Options: DENY`, `nosniff`, a strict `Referrer-Policy`, a locked-down `Permissions-Policy` and COOP/CORP. A CSP `<meta>` tag is also added for hosts that can't set headers.
- **Build-time templates escape every value** by default (`src/templates/html.js`). Links only allow `http(s)`/`mailto`, and external links use `rel="noopener noreferrer"`.
- **No `innerHTML` at runtime.** DOM changes use `textContent`/`createElement` only.
- The email address never appears as one string in the HTML (it's put together in JS), which stops simple scrapers. Your phone number is deliberately left off the site.
- Only one runtime dependency (`three`), pinned to an exact version. `npm audit` reports 0 vulnerabilities.

## Deploy

The output is a static `dist/` folder, so any static host works. **Cloudflare Pages** is the recommended choice: it's free, has a global CDN, gives free HTTPS, applies the `_headers` file, and makes custom domains easy.

### Cloudflare Pages (recommended)

1. Push this folder to a GitHub repository.
2. In Cloudflare, go to **Workers & Pages → Create → Pages → Connect to Git** and pick the repo.
3. Set the build command to `npm run build` and the output directory to `dist`.
4. Deploy. You'll get a `*.pages.dev` URL right away.
5. **Custom domain:** buy a domain (e.g. `fahmirbbn.dev`) from any registrar, or from Cloudflare Registrar at cost. Then go to **Pages project → Custom domains → Set up a domain** and follow the DNS prompt. HTTPS is issued automatically.

### Netlify

Import the repo. `netlify.toml` already sets the build command and output folder. Add your domain under **Domain management**.

### Before going live

- [ ] Set `site.url` in `src/content/profile.js` to your real domain
- [ ] Update `Canonical` in `public/.well-known/security.txt`
- [ ] Once HTTPS works on the domain, you can submit it to [hstspreload.org](https://hstspreload.org) (the header already allows it)
- [ ] Check your headers with [securityheaders.com](https://securityheaders.com)
