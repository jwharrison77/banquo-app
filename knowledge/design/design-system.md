# Banquo Design System

The ux-ui agent and every prototype build follow this file. The brand source is the marketing pages (`investor-overview.html`, `MARKETING/banquo-investor-infographic.html`, `banquo-wizard__1_.html`). **Dark is the default theme.** The existing light theme stays and is documented below.

Every contrast ratio here was computed with the WCAG 2.x relative luminance formula (script at the bottom), not estimated.

## Accessibility rules (WCAG 2.2 AA, testable)

1. **Text contrast:** at least 4.5:1 for normal text, 3:1 for large text (24px and up, or 18.66px and up bold).
2. **UI contrast:** at least 3:1 for UI components and meaningful graphics (input borders, focus rings, icons that carry meaning, chart marks) against what sits next to them.
3. **No color-only status:** success, warning, danger and info always come with an icon or a text label. Crimson is never the only signal of anything on a dark background.
4. **Visible focus on every interactive element:** a 2px ghost-glow (`#f5d97c`) outline on dark, a 2px crimson (`#7a1f24`) outline on light, with a 2px offset. Never remove an outline without replacing it.
5. **Targets:** 24 by 24px minimum on everything; 44 by 44px for primary actions.
6. **Keyboard:** every interaction works with a keyboard alone (Tab, Shift+Tab, Enter, Space, Escape, arrow keys where expected). No keyboard traps. Modals trap focus while open and return it on close.
7. **Motion:** honor `prefers-reduced-motion` for all animation. With reduced motion, transitions become instant or a simple fade.
8. **Zoom:** layouts stay usable at 200% browser zoom with no lost content or functions. Desktop first does not excuse clipping at 200%.

## Dark theme (default)

| Token | Value | Role |
|---|---|---|
| ink | `#0a0706` | Base background |
| stage | `#120d0c` | Surface, sidebar |
| velvet | `#1c1413` | Elevated surface, cards, modals |
| parchment | `#f4ede2` | Primary text |
| parchment-dim | `#cfc6b3` | Secondary text |
| parchment-mute | `#8e8778` | Muted text |
| crimson | `#7a1f24` | Primary action fill |
| crimson-bright | `#a6282f` | Primary action fill, hover |
| gold | `#c9a14a` | Accent, labels |
| gold-dim | `#8a6f3a` | Borders, large text only |
| ghost-glow | `#f5d97c` | Highlight, focus ring |

### Measured contrast, dark

| Pair | Ratio | Rule |
|---|---|---|
| parchment on ink | 17.27 | Any text |
| parchment on stage | 16.59 | Any text |
| parchment on velvet | 15.58 | Any text |
| parchment-dim on ink | 11.84 | Any text |
| parchment-dim on velvet | 10.68 | Any text |
| parchment-mute on ink | 5.63 | Normal text OK |
| parchment-mute on stage | 5.41 | Normal text OK |
| parchment-mute on velvet | 5.08 | Normal text OK |
| gold on ink | 8.30 | Any text |
| gold on stage | 7.97 | Any text |
| gold on velvet | 7.49 | Any text |
| ghost-glow on ink | 14.44 | Any text, focus ring |
| ghost-glow on velvet | 13.03 | Any text, focus ring |
| gold-dim on ink | 4.22 | **Large text and UI borders only.** Fails 4.5:1 for normal text |
| gold-dim on velvet | 3.81 | **Large text and UI borders only** |
| parchment on crimson | 8.81 | Button text OK |
| parchment on crimson-bright | 6.09 | Button text OK |
| crimson on ink | 1.96 | **Never use crimson as text or as the only indicator on dark backgrounds** |
| crimson-bright on ink | 2.84 | **Never use crimson as text or as the only indicator on dark backgrounds** |

## Light theme

### Brand pairs on parchment

When a light surface uses the brand parchment (`#f4ede2`) as its background:

| Pair | Ratio | Rule |
|---|---|---|
| ink on parchment | 17.27 | Any text |
| crimson on parchment | 8.81 | Any text, focus ring |
| crimson-bright on parchment | 6.09 | Any text |
| gold-dim on parchment | 4.09 | **Not allowed as body text.** Large text and borders only |
| parchment-mute on parchment | 3.07 | **Not allowed as text** |
| gold on parchment | 2.08 | **Not allowed as text.** Decorative only |

On parchment, use ink, crimson or crimson-bright for text. Never gold or gold-dim as body text.

### Tokens in `style.css` today (`[data-theme="light"]`)

| Token | Value |
|---|---|
| `--color-bg-base` | `#F9FAFB` |
| `--color-bg-surface` | `#FFFFFF` |
| `--color-bg-elevated` | `#F3F4F6` |
| `--color-bg-overlay` | `#E5E7EB` |
| `--color-border` | `#E5E7EB` |
| `--color-border-subtle` | `#F3F4F6` |
| `--color-border-strong` | `#D1D5DB` |
| `--color-text-primary` | `#111827` |
| `--color-text-secondary` | `#374151` |
| `--color-text-muted` | `#6B7280` |
| `--color-text-disabled` | `#9CA3AF` |
| `--color-sidebar-bg` | `#1F2937` |
| `--color-sidebar-text` | `#D1D5DB` |
| `--color-sidebar-active-text` | `#FFFFFF` |
| `--color-accent-gold` | `#8a6010` |
| `--legacy-purple-text` | `#8a6b1f` (legacy name; the value is a dark gold) |

### Measured contrast, light (base `#F9FAFB` / surface `#FFFFFF` / elevated `#F3F4F6`)

| Text or UI color | On base | On surface | On elevated | Result |
|---|---|---|---|---|
| text-primary `#111827` | 16.98 | 17.74 | 16.12 | Pass |
| text-secondary `#374151` | 9.86 | 10.31 | 9.37 | Pass |
| text-muted `#6B7280` | 4.63 | 4.83 | 4.39 | **Fails 4.5:1 on elevated** |
| text-disabled `#9CA3AF` | 2.43 | 2.54 | 2.31 | Fails; allowed only for truly disabled controls (WCAG exempts them), never for information |
| accent-gold `#8a6010` | 5.34 | 5.58 | 5.07 | Pass |
| legacy-purple-text `#8a6b1f` | 4.78 | 5.00 | 4.54 | Pass, barely on elevated |
| crimson `#7a1f24` | 9.81 | 10.25 | 9.31 | Pass, use for focus ring |
| app gold `#C9A961` | 2.15 | 2.25 | 2.04 | **Fails. Never text on light** |
| border `#E5E7EB` | 1.18 | 1.24 | 1.13 | **Fails 3:1 where it is the only edge of an input or control** |
| border-strong `#D1D5DB` | 1.41 | 1.47 | 1.34 | **Fails 3:1 where it is the only edge of an input or control** |

Sidebar on light theme: sidebar-text on sidebar-bg 9.96, white on sidebar-bg 14.68. Pass.

## Typography

- **Fraunces** for display headings.
- **Cormorant Garamond italic** for short accents only (a phrase, an epigraph). Never body text, never data.
- **Inter** for UI text, tables and data. This replaces the old "avoid Inter" rule.
- **JetBrains Mono** for small uppercase labels and metadata.
- Data values (numbers in tables, cards, budgets) are never smaller than 14px.
- Base body size 16px, line height 1.5.

## Status colors

Success, warning, danger and info always come with an icon or a text label ("Over budget", "At risk"). On dark backgrounds, check every status color against the surface it sits on with the script below before use; crimson fails as text there.

## Interaction

- Targets: 24 by 24px minimum on everything (WCAG 2.2 AA), 44 by 44px for primary actions.
- Visible focus on every interactive element (see rule 4).
- Destructive actions get stronger treatment and clear consequence text; don't confirm every low risk action.
- Empty states say what is missing and what to do. See `knowledge/copy/voice-and-tone.md`.
- Desktop first: no `sm:`, `md:` or `lg:` Tailwind modifiers in app screens during Phase 1 (see `knowledge/banquo/stack.md`).

## Follow-up tickets (Accessibility & Polish lane)

Known drift. Logged here, not fixed. Each is a candidate ticket.

1. `style.css` still sets `--color-primary` to violet `#7C3AED` (3.52:1 on ink, fails for text) and `--color-accent` to blue `#05a9fe` (white text on it is 2.59:1). Both should move to the brand tokens above.
2. The app's gold `--color-accent-gold: #C9A961` differs from the brand gold `#c9a14a`. Pick one.
3. The wizard (`banquo-wizard__1_.html`) `.scene-label` uses crimson text on ink (1.96:1). Fails.
4. Light theme `--color-text-muted` on `--color-bg-elevated` is 4.39:1. Fails for normal text.
5. Borders `--color-border` and `--color-border-strong` are under 3:1 in both themes (dark `#374151` on ink is 1.95:1). Inputs need a 3:1 edge.

<details>
<summary>How the ratios were computed</summary>

WCAG 2.x relative luminance, run with Node 18:

```js
const L=h=>{const c=h.replace('#','').match(/../g).map(x=>parseInt(x,16)/255).map(v=>v<=0.03928?v/12.92:((v+0.055)/1.055)**2.4);return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]};
const cr=(a,b)=>{const[x,y]=[L(a),L(b)].sort((p,q)=>q-p);return ((x+0.05)/(y+0.05)).toFixed(2)};
console.log(cr('#f4ede2','#0a0706')); // 17.27
```

</details>
