# Vanta & Lux — Bespoke Architectural Cinema

Marketing site for **Vanta & Lux**, a bespoke architectural home cinema design, engineering and installation studio.

A dependency-free static site: semantic HTML5, custom CSS variables and vanilla JavaScript. No build step.

## Run locally

```bash
# any static server works
python3 -m http.server 8080
# then open http://localhost:8080
```

Or open `index.html` directly in a browser.

## Structure

```
index.html        Page markup (nav, hero, philosophy, tiers, process, specs, CTA, footer, inquiry modal)
css/styles.css    Design system tokens, layout, components, responsive rules
js/main.js        Nav, scroll reveals, tier configurator, timeline progress, counters, multi-step inquiry form
assets/           Favicon; img/ holds the theatre photograph (WebP + JPEG, 1280 & 2400 px)
```

## Design system

| Token | Value | Name |
|---|---|---|
| `--bg-primary` | `#0B0C0E` | Blackout Velvet |
| `--bg-secondary` | `#16181D` | Acoustic Slate |
| `--accent-gold` | `#C89B54` | Anamorphic Amber |
| `--text-primary` | `#E8ECF2` | Projector Beam |
| `--text-muted` | `#7A818E` | Baffle Grey |

Typography: **Cinzel** (display), **Plus Jakarta Sans** (body), **JetBrains Mono** (technical specs).

## Editing content

- **Showcase markers** ("Anatomy of a Reference Theatre") are in the `HOTSPOTS` array in `js/main.js`; `x`/`y` are percentages of the photo. The spec figures there are illustrative — confirm against the real build.

- **Tier data** (specs, room requirements, investment ranges, lead times) lives in the `TIERS` array at the top of the configurator block in `js/main.js`. Investment figures are indicative placeholders — confirm before launch.
- **Contact details** in the footer are placeholders (`studio@vantalux.com`, `+44 (0)20 0000 0000`).

## Inquiry form

The room assessment form validates and shows a confirmation state entirely client-side. To capture submissions, replace the `setTimeout` in the `submit` handler in `js/main.js` with a `fetch` POST to your endpoint (e.g. Netlify Forms, Formspree, a CRM webhook, or a Supabase table).

## Accessibility

- Skip link, landmark regions, labelled sections
- ARIA tabs with arrow/Home/End keyboard support in the configurator
- Modal dialog with focus trap, Escape to close and focus return
- Inline validation with `aria-invalid` / `aria-describedby`
- `prefers-reduced-motion` respected throughout
