# Buttons, colour and dark mode

| | |
|---|---|
| **Applies to** | every page |
| **Score today** | 4/10 |
| **How it was checked** | browser and code |
| **Findings** | 1 critical, 6 high, 3 medium, 1 low |

One component causes contrast failures on nearly every page. It is the best-value fix in this audit.

**What makes this page its own:** Every colour pair is measured in both themes, so nothing depends on the page to be readable.

## Existing UI

This is a pattern used across many pages. The page docs hold the screenshots.

## Proposed UI

Laptop on the left, phone on the right. People, companies and values are invented to show a busy platform.

### Light theme

![Proposed, light: Buttons, colour and dark mode](../assets/proposed/shared_buttons-and-colour.light.webp)

### Dark theme

![Proposed, dark: Buttons, colour and dark mode](../assets/proposed/shared_buttons-and-colour.dark.webp)

```css
/* app/globals.css */
:root, .dark {
  --brand: #1769E0;      /* fills */
  --on-brand: #FFFFFF;   /* text on fills, same in both themes */
  --danger: #C62828;
  --on-danger: #FFFFFF;
}
```
```tsx
// button variants
default:     "bg-[--brand] text-[--on-brand] hover:brightness-95"
destructive: "bg-[--danger] text-[--on-danger]"
outline:     "border border-border bg-card text-foreground"
ghost:       "text-foreground hover:bg-muted"
```

## Issues and fixes

| # | Severity | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | Critical | Destructive buttons show black text on red in light mode. | [`button.tsx:15`](../../../src/components/ui/button.tsx#L15) | Use `text-white` through a defined token. |
| 2 | High | The primary button label is 3.41:1. Body text needs 4.5:1. | Measured on every page | Fill #1769E0 with white text, about 5:1. |
| 3 | High | In dark mode the label on blue becomes near-black. | Seen on every page in dark mode | Separate `--on-brand` from `--primary-foreground`. |
| 4 | High | Some surfaces invert wrongly in dark mode: the event hero turns white, and event cards fade to white. | Seen in dark mode | Use a fixed dark overlay for text on images. |
| 5 | Medium | `ghost` draws text as a blue-to-purple gradient, so "Cancel" and "Read More" look like brand links. | Seen on Create Event, Courses | Plain foreground text. |
| 6 | Medium | Button corners change with size: round by default, square at `sm` and `lg`. | Seen on Talent Pool and Jobs | One radius for all sizes. |
| 7 | Low | Secondary actions use a 2px blue outline as strong as the primary. Filter tabs use it too. | Seen on Leaderboard, IG Requests | 1px neutral border; segmented control for filters. |

## More issues from the second audit

| # | Severity | Issue | Fix | Status |
|---|---|---|---|---|
| 8 | High | **Status and category chips fail contrast** (DS-05). `.ig-*`, `.app-status-*` utilities in `globals.css`; pending-verification banners; IG category chips; event category chips | Add paired tokens per status: `--status-warning-bg: #fffbeb; --status-warning-fg: #92400e` (≈7:1), and likewise success `#065f46` on `#ecfdf5`, danger `#991b1b` on `#fef2f2`, info `#1e40af` on `#eff6ff`. Chips use the `-fg` token for text and the hue only for a 6px dot or border. Never use a chart colour as text. | Applies to many pages |
| 9 | High | **The brand blue fails contrast** (DS-18). Active nav item, auth primary buttons, home CTAs, outline buttons, calendar "today", search tab pill, pagination "Next" | Introduce `--brand: #1d6fe0` (4.6:1 with white) for fills and text, keep `#2e85fe` for large decorative areas only. Decide once whether primary buttons are brand blue or black (today both exist). | Applies to many pages |
| 10 | High | **The `ghost` Button variant makes icons invisible** (DS-37). `ghost` is `text-transparent bg-linear-to-r … bg-clip-text` (gradient text). Lucide icons draw with `currentColor`, so they're invisible unless the caller adds its own `text-*` class. In the browser, the Courses "Read More" overlay close button computes `color: rgba(0,0,0,0)`, and no X is visible on desktop or mobile. The file's own comment already recommends `plain` for icon buttons. | Make `ghost` a plain quiet button (`text-foreground hover:bg-muted`) and move the gradient text to a separate `gradient-text` variant for the few marketing CTAs that want it. Then audit the icon-only ghost buttons. | Applies to many pages |
| 11 | Medium | **The destructive button references an undefined colour token** (DS-06). `mulearn-whitish` isn't defined in `globals.css` or the Tailwind theme, so the class does nothing and the text colour is inherited. The sidebar Logout happens to inherit white, but any destructive button inside dark-text containers renders dark text on red. White on `#f44336` is only 3.68:1 anyway. | `text-white` (or a `--destructive-foreground` token, which already exists but is unused) and a darker red (`#d32f2f`, 4.98:1 with white). | Applies to many pages |

## Components

- **Reuse as they are:** `Button`, with the same variants and props; only colour tokens change

[Back to the index](../README.md)
