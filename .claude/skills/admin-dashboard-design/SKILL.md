---
name: "Enterprise Dashboard Design System"
description: "Luxury dark-theme enterprise dashboard — Porsche instrumentation meets Bloomberg terminal. Defines elevation model, component primitives with exact CSS, data visualization, animation choreography, layout grids, and copy-pasteable Tailwind class strings for every element. Use when building or modifying any admin UI."
---

# Enterprise Dashboard Design System

## Design Philosophy

**Luxury control center.** Every element communicates precision, authority, and sophistication. The interface should feel like commanding a high-performance machine — not using a SaaS tool.

**Four laws:**
1. **Elevation through luminance** — higher surfaces are lighter. Borders are nearly invisible. Depth comes from color, not decoration.
2. **Data is the hero** — numbers and charts are the loudest elements. All chrome (labels, borders, nav) whispers.
3. **Alive, never animated** — motion signals system health. It is functional, not decorative. No bounce, no spring, no wiggle.
4. **Density without clutter** — show more data per viewport than competitors, but with ruthless typographic hierarchy so the eye knows exactly where to go.

---

## Elevation Model

Five luminance layers. NO pure black (`#000`). Every surface has a cool blue undertone.

| Layer | Hex | Tailwind-safe | Use |
|-------|-----|--------------|-----|
| 0 | `#050509` | `bg-[#050509]` | Page body |
| 1 | `#070b14` | `bg-[#070b14]` | Sidebar, fixed nav |
| 2 | `#0c111d` | `bg-[#0c111d]` | Cards, panels, content surfaces |
| 3 | `#111827` | `bg-gray-900` | Dropdowns, modals, tooltips |
| 4 | `#1e293b` | `bg-slate-800` | Focused inputs, drag states |

**Glass (rare, premium focal elements only):**
```
bg-[rgba(12,17,29,0.65)] backdrop-blur-[24px] backdrop-saturate-[1.2] border border-[rgba(148,163,184,0.06)]
```

**Ambient atmosphere (on page body):**
Three subtle radial color bleeds — teal top-left, cyan bottom-right, violet center:
```css
background-image:
  radial-gradient(ellipse 600px 400px at 15% 5%, rgba(20,184,166,0.04), transparent 70%),
  radial-gradient(ellipse 500px 500px at 85% 80%, rgba(34,211,238,0.03), transparent 70%),
  radial-gradient(ellipse 400px 300px at 50% 50%, rgba(167,139,250,0.015), transparent 60%);
```

---

## Color Tokens

### Accents
| Token | Hex | Tailwind | Semantic |
|-------|-----|----------|----------|
| primary | `#14b8a6` | `text-teal-500` | CTAs, active states, primary metrics |
| secondary | `#22d3ee` | `text-cyan-400` | Secondary metrics, links |
| success | `#22c55e` | `text-green-500` | Positive trends, healthy |
| warning | `#f59e0b` | `text-amber-500` | Bookings, attention needed |
| error | `#ef4444` | `text-red-500` | Bounces, failures |
| purple | `#a78bfa` | `text-violet-400` | Sequences, mid-funnel |

### Accent Opacity Rules
| Context | Opacity | Example |
|---------|---------|---------|
| Text / metric value | 100% | `text-teal-500` |
| Status dot | 100% | `bg-teal-500` |
| CTA button bg | 100% | `bg-teal-500` |
| Icon in circle | 80% | `text-teal-500/80` |
| Hover border | 25% | `border-teal-500/25` |
| Bottom accent line | 20% | `bg-teal-500/20` |
| Badge bg | 6% | `bg-teal-500/[0.06]` |
| Badge border | 10% | `border-teal-500/10` |
| Card tint | 5% | `bg-teal-500/[0.05]` |

### Text
| Role | Color | Tailwind |
|------|-------|----------|
| Title | `#f8fafc` | `text-slate-50` |
| Primary text | `#e2e8f0` | `text-slate-200` |
| Secondary | `#cbd5e1` | `text-slate-300` |
| Muted label | `#64748b` | `text-slate-500` |
| Faint / disabled | `#475569` | `text-slate-600` |
| Placeholder | `#334155` | `text-slate-700` |

### Borders
| State | Value | Tailwind |
|-------|-------|----------|
| Resting | `rgba(148,163,184,0.06)` | `border-slate-400/[0.06]` |
| Hover | `rgba(56,72,106,0.25)` | `border-slate-600/25` |
| Accent hover | `rgba(20,184,166,0.2)` | `border-teal-500/20` |
| Divider | `rgba(148,163,184,0.04)` | `border-slate-400/[0.04]` |

---

## Typography

**Inter only.** Two weights per element max.

| Role | Class string |
|------|-------------|
| Page title | `text-[28px] font-bold tracking-[-0.03em] leading-none text-slate-50` |
| Section heading | `text-[13px] font-semibold uppercase tracking-[0.06em] text-slate-500` |
| Card label | `text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-600` |
| Metric (large) | `text-[32px] font-bold tracking-[-0.02em] leading-none` + accent color |
| Metric (card) | `text-[28px] font-bold tracking-[-0.02em] leading-none` + accent color |
| Body | `text-sm text-slate-300` |
| Table header | `text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-600` |
| Table cell | `text-[13px] text-slate-200` |
| Caption | `text-xs text-slate-600` |
| Badge | `text-[11px] font-semibold tracking-[0.02em]` + status color |
| Button primary | `text-[13px] font-semibold tracking-[0.02em] text-slate-950` |
| Input | `text-sm text-slate-100 placeholder:text-slate-700` |

### Number Rules
- Counts ≥1,000: use `toLocaleString()` → `8,720`
- Rates: 1 decimal → `2.4%`
- Negative: real minus sign `−` not hyphen `-`
- NEVER: `%2.4%`, `$undefined`, `NaN`

---

## Spacing

4px base. Tailwind scale only.

| Context | Class |
|---------|-------|
| Card padding | `p-6` |
| Section vertical gap | `space-y-8` |
| Card grid gap | `gap-4` |
| Chart grid gap | `gap-6` |
| Within-card gap | `space-y-4` |
| Label → value | `mt-2` |
| Icon → text | `gap-2.5` |
| Page horizontal padding | `px-8` |
| Page vertical padding | `py-6` |

---

## Component Specifications

### Card
```
Tailwind: rounded-2xl p-6 bg-[#0c111d] border border-slate-400/[0.06]
          transition-all duration-200
          hover:border-slate-600/25 hover:-translate-y-px
          hover:shadow-[0_4px_24px_-4px_rgba(0,0,0,0.3),0_0_0_1px_rgba(20,184,166,0.08)]
```
Bottom accent line (inside card, absolute):
```
absolute bottom-0 inset-x-0 h-0.5 bg-gradient-to-r from-teal-500/20 to-transparent
```

### KPI Card
Structure:
```
[28px icon-circle] LABEL                    ← row, gap-2.5

VALUE (28px)                    ▲ +3.2%     ← row, justify-between, mt-4

───── accent line (2px) ─────               ← absolute bottom
```

Icon circle: `w-7 h-7 rounded-lg bg-teal-500/[0.08] flex items-center justify-center`
Icon inside: `w-3.5 h-3.5 text-teal-500/80`
Trend pill: `px-2 py-0.5 rounded-full text-[11px] font-semibold` + success/error colors at 8% bg

### Status Badge
```
inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full
text-[11px] font-semibold capitalize
bg-{status}/[0.05] border border-{status}/10 text-{status}
```
Dot: `w-1.5 h-1.5 rounded-full bg-{status}`

### Data Table
Container: `rounded-2xl overflow-hidden bg-[#0c111d]` (NO outer border)
Header row: `bg-[#070b14]` with bottom `border-b border-slate-400/[0.04]`
Cell padding: `px-5 py-3.5`
Row hover: `hover:bg-teal-500/[0.02]` + left `border-l-[3px] border-transparent hover:border-teal-500/30`
Zebra: odd rows `bg-white/[0.008]`
Pagination bar: `bg-[#070b14] px-5 py-3 flex items-center justify-between`

### Form Input
```
w-full rounded-xl px-4 py-3 text-sm
bg-[rgba(8,12,22,0.6)] border border-slate-700/15
text-slate-100 placeholder:text-slate-700
outline-none transition-all duration-150
focus:border-teal-500/40 focus:ring-[3px] focus:ring-teal-500/[0.06]
```

### Buttons
| Type | Class string |
|------|-------------|
| Primary | `h-10 px-4 rounded-xl text-[13px] font-semibold tracking-[0.02em] bg-teal-500 text-slate-950 hover:brightness-110 transition-all duration-150` |
| Secondary | `h-10 px-4 rounded-xl text-[13px] font-semibold tracking-[0.02em] text-teal-500 border border-teal-500/25 hover:bg-teal-500/[0.06] transition-all duration-150` |
| Ghost | `h-10 px-4 rounded-xl text-[13px] font-semibold text-slate-400 hover:bg-white/[0.04] transition-all duration-150` |

---

## Data Visualization

### Chart wrapper
```
rounded-2xl p-6 bg-[#0c111d] border border-slate-400/[0.06]
```
Label above chart: section heading style. Chart height: `h-[280px]`.

### Recharts config (copy-paste)
```tsx
const GRID = { stroke: 'rgba(51,65,85,0.12)', strokeDasharray: '3 6', vertical: false }
const AXIS = { tick: { fill: '#475569', fontSize: 11, fontWeight: 500 }, tickLine: false, axisLine: false }
const TOOLTIP_STYLE = {
  contentStyle: { background: '#111827', border: '1px solid rgba(51,65,85,0.25)', borderRadius: 12, padding: '10px 14px', boxShadow: '0 8px 32px rgba(0,0,0,0.4)' },
  labelStyle: { color: '#475569', fontSize: 11, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' as const, marginBottom: 6 },
}

// Gradient defs
<defs>
  <linearGradient id="tealFill" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stopColor="#14b8a6" stopOpacity={0.15} />
    <stop offset="95%" stopColor="#14b8a6" stopOpacity={0} />
  </linearGradient>
</defs>
```

Lines: `strokeWidth={2} dot={false} type="monotone"`
Area: `fill="url(#tealFill)" stroke="#14b8a6" strokeWidth={2}`

### Funnel bars
Container: chart wrapper. Each bar row:
```
Label (fixed w-28, right-aligned, text-[13px] text-slate-400)
Bar (flex-1, h-10, rounded-xl, overflow-hidden)
  Inner: motion.div with animated width, bg gradient from color/10 to color/25, border-l-[3px] solid color
  Value left-aligned inside, percentage right-aligned
```
Mount: stagger 100ms per bar, duration 700ms, ease `[0.16, 1, 0.3, 1]`.

---

## Animation

### Mount choreography
```
0ms    — bg + ambient (instant)
100ms  — sidebar (300ms ease-out, from x: -20, opacity 0)
150ms  — page title (200ms, opacity)
200ms  — KPI cards (50ms stagger, 350ms each, from y: 12, opacity 0)
500ms  — charts (400ms, opacity)
700ms  — secondary content (300ms, opacity)
```

### Interactions
| Trigger | CSS/Framer | Duration |
|---------|-----------|----------|
| Card hover | `hover:-translate-y-px` + shadow | 200ms ease-out |
| Row hover | bg + left border | 150ms (CSS transition) |
| Button hover | brightness | 100ms |
| Value mount | `from={{ opacity: 0, y: 8 }}` | 600ms ease-out |
| Funnel bar | `from={{ width: 0 }}` | 700ms `[0.16,1,0.3,1]` |

### Hard rules
- Max 2 animated properties per element
- NEVER bounce/spring/elastic on data
- `ease-out` for enters, `ease-in` for exits
- 50ms stagger minimum (30ms is imperceptible)
- Mount once, never re-animate on state change
- Respect `prefers-reduced-motion`

---

## Layout

### Page structure
```
Sidebar (fixed, w-64) | Main (flex-1, max-w-[1400px] mx-auto px-8 py-6)
```
Top of main: 2px gradient line `bg-gradient-to-r from-teal-500/30 via-cyan-400/20 to-transparent`

### Sidebar
- bg: Layer 1 `#070b14`, opaque (no blur)
- Right border: `border-r border-slate-400/[0.04]`
- Logo: 32px gradient circle (teal→cyan), brand text 11px weight-700 tracking-[0.2em] uppercase slate-400
- Nav item: h-10, px-3, rounded-lg, icon 20px stroke + label 13px weight-500
  - Default: icon slate-600, label slate-500
  - Hover: icon slate-400, label slate-400, bg white/[0.02]
  - Active: icon teal-500, label teal-500, bg teal-500/[0.06], left 3px gradient bar
- Footer: divider `border-t border-slate-400/[0.04]`, text 11px slate-700

### Responsive grids
| Content | xl (≥1280) | lg (≥1024) | md (≥768) | sm |
|---------|-----------|-----------|----------|-----|
| KPI cards | 4 cols | 4 cols | 2 cols | 1 col |
| Charts | 2 cols | 2 cols | 1 col | 1 col |
| Campaign cards | 3 cols | 2 cols | 1 col | 1 col |

---

## Skeleton Loading

Replace content with shimmer blocks while loading:
```css
@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
```
```
rounded-lg bg-gradient-to-r from-[#0c111d] via-[#111827] to-[#0c111d]
bg-[length:200%_100%] animate-[shimmer_1.5s_ease-in-out_infinite]
```
KPI skeleton: `h-8 w-24`. Chart: `h-[280px]`. Table row: `h-12` × 6 rows.

---

## Empty States

Center vertically and horizontally:
```
[48px SVG icon, text-slate-700]
Title: text-[15px] font-semibold text-slate-300, mt-4
Subtitle: text-[13px] text-slate-600, mt-1
CTA button (primary style), mt-6
```

---

## 15 Anti-Patterns

1. NEVER text emoji — always SVG (stroke style, not filled)
2. NEVER border opacity > 0.06 at rest (max 0.25 on hover)
3. NEVER pure white `#fff` text — max `#f8fafc`
4. NEVER `rounded-md` or `rounded-lg` on cards — always `rounded-2xl`
5. NEVER mix inline `style={{}}` with Tailwind on same element
6. NEVER "Loading..." text — use skeleton shimmer
7. NEVER `%2.4%` — always `2.4%`
8. NEVER >2 font weights per card
9. NEVER box-shadow blur > 32px
10. NEVER badge bg opacity > 10%
11. NEVER >4 KPI cards per row
12. NEVER gradient text except page title
13. NEVER animate color (animate opacity instead)
14. NEVER gap < 16px between cards
15. NEVER border AND shadow on same element (pick one for elevation)
