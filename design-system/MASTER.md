# ScamGraph — Design System Master Specification (`design-system/MASTER.md`)

- **Product:** ScamGraph — Hệ thống Phân tích và Truy vết Tội phạm Công nghệ Cao
- **Style:** Data-Dense Dashboard · Cổng thông tin nghiệp vụ tối giản, sắc nét
- **Modes:** Light Mode (default) + Dark Mode (`:root[data-theme="dark"]`)
- **CSS Architecture:** Pure CSS with global custom properties (zero Tailwind utility rewrite)

---

## 1. Color Tokens

### Light Mode (`:root`)
| Token | Value | Usage |
|-------|-------|-------|
| `--color-primary` | `#1e40af` | Primary actions, active nav, confirmed edges |
| `--color-primary-hover` | `#1d4ed8` | Hover state for primary buttons |
| `--color-primary-soft` | `#eff6ff` | Active nav tint, subtle info callouts |
| `--color-secondary` | `#3b82f6` | Secondary accents, chart bars, focus highlights |
| `--color-accent` | `#d97706` | Amber highlights, warning accents |
| `--color-bg` | `#f8fafc` | Workspace page canvas background |
| `--color-surface` | `#ffffff` | Cards, panels, modals, tables |
| `--color-surface-subtle` | `#f1f5f9` | Table headers, subtle wells, hover surfaces |
| `--color-border` | `#dbeafe` | Soft structural dividers |
| `--color-border-strong` | `#cbd5e1` | Input borders, card borders |
| `--color-text` | `#0f172a` | Primary headings & high-contrast body text |
| `--color-text-secondary` | `#334155` | Body copy, table cells |
| `--color-muted` | `#475569` | Secondary labels, metadata (contrast ≥ 4.5:1) |
| `--color-danger` | `#dc2626` | Errors, high-risk badges, destructive actions |
| `--color-success` | `#15803d` | Confirmed links, approved states |
| `--color-warning` | `#b45309` | Pending review, suggested states |

### Dark Mode (`:root[data-theme="dark"]`)
| Token | Value | Usage |
|-------|-------|-------|
| `--color-primary` | `#60a5fa` | Primary accents on dark surfaces |
| `--color-primary-hover` | `#93c5fd` | Hover state for primary accents |
| `--color-primary-soft` | `#172554` | Active nav tint on dark sidebar |
| `--color-bg` | `#0b1120` | Deep navy-slate canvas |
| `--color-surface` | `#111827` | Cards, panels, modals |
| `--color-surface-subtle` | `#1e293b` | Table headers, elevated wells |
| `--color-border` | `#1e293b` | Subtle dark dividers |
| `--color-border-strong` | `#334155` | Input & card borders |
| `--color-text` | `#f1f5f9` | Primary headings & high-contrast text |
| `--color-text-secondary` | `#cbd5e1` | Body copy, table cells |
| `--color-muted` | `#94a3b8` | Secondary labels & metadata |
| `--color-danger` | `#f87171` | High-risk / error text |
| `--color-success` | `#4ade80` | Confirmed / approved text |
| `--color-warning` | `#fbbf24` | Pending / suggested text |

---

## 2. Typography
- `--font-sans`: `"Be Vietnam Pro", "Fira Sans", "Segoe UI", system-ui, -apple-system, sans-serif`
- `--font-mono`: `"Fira Code", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`
- **Tabular Numbers:** Apply `font-variant-numeric: tabular-nums` and `--font-mono` to IDs (`PA-xxx`, `HS-xxx`, `CB-xxx`, `CUM-xxx`), amounts, timestamps, and KPI values.

---

## 3. Elevation, Radii & Motion
- `--radius-sm`: `6px`
- `--radius-md`: `8px`
- `--radius-lg`: `12px`
- `--shadow-sm`: `0 1px 2px rgba(15, 23, 42, 0.05)`
- `--shadow-md`: `0 4px 12px rgba(15, 23, 42, 0.08)`
- `--shadow-lg`: `0 16px 36px rgba(15, 23, 42, 0.14)`
- **Accessibility:** Visible `:focus-visible` ring (`2px solid var(--color-primary)`), `cursor: pointer` on interactive controls, `prefers-reduced-motion: reduce` disables non-essential transitions and animations.
