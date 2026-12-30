---
name: "KrishiHaat"
description: "A calm, trustworthy farm-to-home harvest pre-order marketplace design system rooted in Bangladeshi agriculture, pairing deep forest green with warm cream surfaces and crisp sans-serif typography."
---

## Overview

KrishiHaat connects urban Bangladeshi households directly with verified smallholder farmers and regional harvest operators through transparent, batch-based pre-orders. The interface must feel like a dependable, modern food-and-logistics platform—never a flashy consumer promo site or a cluttered enterprise admin panel.

The design system balances **organic warmth** (warm cream grounds, earthy terracotta-amber accents) with **institutional trust** (deep forest green primary actions, crisp hairline borders, tabular numerals for BDT `৳` pricing and harvest weights). Every screen—from public marketplace discovery to operator batch logistics and the AI harvest assistant—shares one unified visual language, generous whitespace, and restrained elevation.

---

## Colors

The palette pairs **Deep Forest Green** (`#012D1D` / `#1B4332`) for primary actions and brand authority with **Fresh Harvest Green** (`#116C4A`) for active states and growth indicators, **Warm Earthy Amber** (`#3E1E00` / `#A36A38`) for seasonal highlights, and **Warm Cream** (`#FBF9F4`) for calm, paper-like page backgrounds.

- **Primary:** Deep Forest Green. Used for primary CTAs, active navigation indicators, and key brand moments.
- **Secondary:** Fresh Harvest Green. Used for secondary confirmations, verified farmer indicators, and progress bars.
- **Tertiary:** Earthy Terracotta-Amber. Used sparingly for harvest window highlights and featured origin tags.
- **Surfaces:** Warm cream (`surface`) for the page canvas, pure white (`surface-container-lowest`) for elevated cards and tables, and soft stone (`surface-container-low`) for sidebars, inputs, and table headers.
- **Status Colors:** Mode-agnostic semantic tokens (`success`, `warning`, `info`, `error`) reserved strictly for batch lifecycle states, payment statuses, and system alerts.

```yaml
colors:
  success: "#146C43"
  on-success: "#FFFFFF"
  success-container: "#D1E7DD"
  on-success-container: "#0A3622"
  warning: "#8C5A00"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#5C3A00"
  info: "#1E5B70"
  on-info: "#FFFFFF"
  info-container: "#D8EFF7"
  on-info-container: "#0F3847"
  light:
    primary: "#012D1D"
    on-primary: "#FFFFFF"
    primary-container: "#1B4332"
    on-primary-container: "#C1ECD4"
    secondary: "#116C4A"
    on-secondary: "#FFFFFF"
    secondary-container: "#D8F5E5"
    on-secondary-container: "#0B4630"
    tertiary: "#3E1E00"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FFEDE2"
    on-tertiary-container: "#6A3B0C"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FBF9F4"
    on-background: "#1B1C19"
    surface: "#FBF9F4"
    surface-dim: "#DBDAD5"
    surface-bright: "#FBF9F4"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F5F3EE"
    surface-container: "#F0EEE9"
    surface-container-high: "#EAE8E3"
    surface-container-highest: "#E4E2DD"
    on-surface: "#1B1C19"
    surface-variant: "#DDE4DE"
    on-surface-variant: "#414844"
    outline: "#717973"
    outline-variant: "#C1C8C2"
    inverse-surface: "#30312E"
    inverse-on-surface: "#F2F1EC"
    inverse-primary: "#A5D0B9"
    shadow: "#000000"
    scrim: "#000000"
  dark:
    primary: "#A5D0B9"
    on-primary: "#0E3727"
    primary-container: "#1B4332"
    on-primary-container: "#C1ECD4"
    secondary: "#86D7AD"
    on-secondary: "#003824"
    secondary-container: "#006443"
    on-secondary-container: "#C1ECD4"
    tertiary: "#FDB87F"
    on-tertiary: "#4D2700"
    tertiary-container: "#5D3102"
    on-tertiary-container: "#FFDCC2"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#131411"
    on-background: "#E4E2DD"
    surface: "#131411"
    surface-dim: "#131411"
    surface-bright: "#393936"
    surface-container-lowest: "#0E0E0C"
    surface-container-low: "#1B1C19"
    surface-container: "#1F201D"
    surface-container-high: "#2A2A27"
    surface-container-highest: "#343532"
    on-surface: "#E4E2DD"
    surface-variant: "#414844"
    on-surface-variant: "#C1C8C2"
    outline: "#8B938D"
    outline-variant: "#414844"
    inverse-surface: "#E4E2DD"
    inverse-on-surface: "#30312E"
    inverse-primary: "#3F6653"
    shadow: "#000000"
    scrim: "#000000"
```

---

## Typography

KrishiHaat uses a clean, modern sans-serif hierarchy: **Jost** for display and section headings (bringing geometric clarity and editorial poise), **Instrument Sans** for all body copy, tables, forms, and UI labels (ensuring crisp legibility across dense dashboards and mobile screens), and **Source Code Pro** for batch IDs, order codes, and tabular reference numbers.

All currency figures (`৳`), weights (`kg`), percentages, and dates must use `tabular-nums` for vertical alignment in tables and cards.

```yaml
typography:
  display-lg:
    fontFamily: "Jost"
    fontSize: 44px
    fontWeight: 600
    lineHeight: 50px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Jost"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 38px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Jost"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 38px
    letterSpacing: -0.5px
  headline-lg-mobile:
    fontFamily: "Jost"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Jost"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.25px
  title-lg:
    fontFamily: "Jost"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.2px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

---

## Layout & Spacing

The layout uses a **12-column max-width grid (`1280px`)** for public marketplace pages and a **persistent `256px` sidebar + fluid main workspace** for role-based dashboards (Buyer, Operator, Admin, Profile, AI Assistant). A strict **4px/8px spacing scale** governs all padding, gaps, and section rhythm.

### Responsive Rules
- **Mobile (`< 768px`, `390px` target):** Single-column stacked layout with `16px` horizontal page margins. Persistent sidebars collapse into a top bar with a slide-over menu trigger. Multi-column stat grids stack to 1 or 2 columns (`grid-cols-1 sm:grid-cols-2`). Tables scroll horizontally inside a bordered wrapper or collapse to summary rows. Typography steps down to `-mobile` tokens (`display-lg-mobile`, `headline-lg-mobile`).
- **Tablet (`768px – 1023px`):** 8-column fluid grid with `24px` margins. Product and batch grids display 2 columns.
- **Desktop (`>= 1024px`, `1280px` target):** Full 12-column grid (`max-w-7xl mx-auto px-6`) for public views; `256px` fixed sidebar + fluid main content (`p-8`) for authenticated dashboards.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

---

## Elevation & Depth

KrishiHaat relies on **tonal surface layering** and **subtle 1px hairline borders** (`outline-variant` at subtle opacity) rather than heavy drop shadows.

- **Page Canvas:** `surface` (`#FBF9F4`)
- **Primary Cards, Tables & Modals:** `surface-container-lowest` (`#FFFFFF`) with a `1px` border (`border-light-outline-variant/60`) and a restrained ambient shadow (`shadow-sm` / `0 1px 2px rgba(27, 28, 25, 0.04)`).
- **Inset Panels & Sidebars:** `surface-container-low` (`#F5F3EE`) with `1px` border separation.
- **Interactive Hover:** Subtle surface shift or border darkening—never dramatic `scale` transforms or heavy glow effects.

---

## Shapes

Corners are consistently softened to feel approachable yet structured.

- **Buttons, Inputs, Selects & Textareas:** `DEFAULT` (`8px`) for crisp alignment in forms and toolbars.
- **Cards, Statistic Tiles & Tables:** `md` (`12px`) for containers and data tables.
- **Modals, Drawers & Feature Banners:** `lg` (`16px`) for elevated overlays and hero media.
- **Status Badges & Filter Pills:** `full` (`9999px`) for compact, scannable status indicators.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

---

## Motion & Micro-interaction

Motion is crisp, quiet, and functional. Interactive controls respond immediately; drawers and modals enter with gentle deceleration. Nothing loops or animates purely for decoration.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

---

## Voice & Content Strategy

- **Tone:** Direct, grounded, transparent, and respectful of both farmers and buyers. Avoid hype or generic e-commerce buzzwords.
- **Capitalisation:** Sentence case for headings, navigation items, table headers, and buttons.
- **Terminology:** Use domain-accurate terms consistently: *Harvest Batch* (not "deal" or "drop"), *Pre-order* (not "booking"), *Origin Hub* (not "warehouse"), *Operator* (regional field coordinator), *BDT / ৳* for all prices.
- **Button Labels:** Verb + object (`Pre-order Batch`, `Approve Dispatch`, `Export Batch CSV`, `Confirm Harvest`).
- **Numbers & Dates:** Currency formatted as `৳1,450` (no unnecessary decimals for whole Taka), weights in `kg` or `ton`, dates as `14 Jun 2026`.

---

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`

## Do's and Don'ts

- **Do** keep every screen in light mode with warm cream (`bg-light-surface`) and crisp white (`bg-light-surface-container-lowest`) cards.
- **Do** enforce uniform button height (`h-10` / `40px` for standard buttons, `h-9` / `36px` for compact table actions) and consistent `rounded` (`8px`) corners.
- **Do** use Material Symbols Outlined for all UI icons.
- **Don't** use gradients, glassmorphism (`backdrop-blur`), neon glows, or decorative `border-l-4` card stripes.
- **Don't** overcrowd dashboards—limit stat rows to 4 key metrics and keep tables clean with clear pagination.
- **Don't** use emojis as UI icons or placeholder copy like `Lorem ipsum` or `John Doe`.
