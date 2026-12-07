# Interface Design System: Child Stunting Research Instrument (ICDEES 2026)

## Direction & Aesthetic
- **Archetype**: Precision Modern Scientific Instrument with crisp monochrome luxury chrome (Apple Health / Vercel / Linear Light) paired with data-only clinical color. Zero news-portal prose clutter, zero SaaS BI card soup, zero neon/purple AI gradients.
- **Default Theme**: Light Mode (`#FAFAFA` canvas, `#FFFFFF` elevated surfaces, `#09090B` deep-ink controls) with an explicit Dark Mode toggle (`#09090B` obsidian canvas, `#111114` surfaces, `#FAFAFA` primary controls).
- **Navigation Shell**: Translucent sticky top bar (`56px`, `backdrop-filter: blur(12px)`) with a minimalist brand mark on the left, a centered 4-tab segmented pill switcher (`Overview · Regional Clustering · Classification · HAZ / WAZ Regression`), and compact utilities (`Evidence`, `EN/ID`, `Theme`) on the right.

## Typography
- **UI & Display**: `Geist` (weights 400, 500, 600, 700; zero serif). Tight display tracking (`-0.03em`), 1.25 scale ratio, weight + ink tier hierarchy over excessive size jumps.
- **Metrics & Tables**: `Geist Mono` with `font-variant-numeric: tabular-nums` strictly for live numbers, Z-scores, probabilities, hashes, and numeric table columns.

## Color Tokens
- **Chrome (Monochrome)**:
  - Light: Canvas `#F3F4F6` (cool mist) + subtle top ambient wash, Surface `#FFFFFF`, Well `#EEF0F4`, Primary Ink `#09090B`, Secondary `#3F3F46`, Tertiary `#52525B`, Muted `#686872`, Primary Control `#09090B` on `#FFFFFF`.
  - Dark: Canvas `#08090A` (Linear obsidian) + subtle top spotlight wash, Surface `#111215`, Elevated `#17191E`, Well `#17191E`, Primary Ink `#FAFAFA`, Secondary `#D4D4D8`, Tertiary `#A1A1AA`, Muted `#8E8E98`, Primary Control `#FAFAFA` on `#09090B`.
- **Data Accent & WHO Clinical Semantics (Data Only)**:
  - Scientific Accent: `#0D9488` (Light text `#0F766E` / Dark `#2DD4BF`)
  - WHO Severely Stunted (`< -3 SD`): `#DC2626` / `#F87171`
  - WHO Stunted / Moderate (`-3 to -2 SD`): `#C2410C` / `#FB923C`
  - WHO Normal: `#0F766E` / `#2DD4BF`
  - WHO Tall / Elevated: `#1D4ED8` / `#60A5FA`
- **Cartography (ColorBrewer 2.0)**:
  - Cluster groups: Teal (`#0F766E` / `#14B8A6`) vs Burnt Orange (`#C2410C` / `#EA580C`)
  - Sequential burden (Stunting / KEK / BBLR): 5-step OrRd ramp
  - Sequential coverage (Immunization): 5-step BuGn/Teal ramp

## Signature Components
1. **Interactive 34-Province Vector Choropleth (`d3-geo` SVG)**: Complete 34/34 Indonesian archipelago polygons (zero external map tiles), 5 switchable indicator layers, pointer-following floating tooltip, zoom/pan/reset controls, and Dot-vs-National-Median sparkline tracks in the Province Profile.
2. **Calibrated WHO Z-Score Clinical Ruler (`-4.0 SD` to `+4.0 SD`)**: Native `role="meter"`, inline clinical cutoffs, clamped active readout pill, and interactive 6-model ensemble spread dots.

## Motion & Mobile Standards
- Custom easing `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, durations `<260ms`, GPU-composited `transform`/`opacity` only, `:active { transform: scale(0.97) }`, full `prefers-reduced-motion` bypass.
- Glassmorphism strictly capped at 2 layers (top bar + map floating controls).
- Mobile-native: `100dvh`, `viewport-fit=cover`, `env(safe-area-inset-*)`, `16px` coarse-pointer inputs, `touch-action: manipulation`, `-webkit-tap-highlight-color: transparent`, 44px touch targets.
