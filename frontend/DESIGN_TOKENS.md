# DARKMIND Design Tokens Documentation

This document provides a comprehensive reference for all design tokens used in the DARKMIND frontend application. Tokens are implemented as CSS custom properties (variables) for runtime theming capability.

## Table of Contents

1. [Color Tokens](#color-tokens)
2. [Typography Tokens](#typography-tokens)
3. [Spacing Tokens](#spacing-tokens)
4. [Border Radius Tokens](#border-radius-tokens)
5. [Shadow Tokens](#shadow-tokens)
6. [Z-Index Tokens](#z-index-tokens)
7. [Transition Tokens](#transition-tokens)
8. [Breakpoint Tokens](#breakpoint-tokens)
9. [Component Dimension Tokens](#component-dimension-tokens)
10. [Usage Guidelines](#usage-guidelines)

---

## Color Tokens

### Background Colors

| Token | Value | Usage |
|-------|-------|-------|
| `--color-bg-primary` | `#0a0a0f` | Main application background |
| `--color-bg-secondary` | `#12121a` | Sidebar, headers, cards |
| `--color-bg-tertiary` | `#1a1a24` | Input backgrounds, hovered elements |
| `--color-bg-hover` | `#222230` | Interactive hover states |

### Text Colors

| Token | Value | Usage |
|-------|-------|-------|
| `--color-text-primary` | `#ffffff` | Primary text content |
| `--color-text-secondary` | `#a0a0b0` | Secondary/muted text |
| `--color-text-inverse` | `#0a0a0f` | Text on accent backgrounds |

### Accent Colors

| Token | Value | Light Variant | Usage |
|-------|-------|---------------|-------|
| `--color-accent-purple` | `#8b5cf6` | `#8b5cf633` | Primary brand, primary buttons |
| `--color-accent-blue` | `#3b82f6` | `#3b82f633` | Info states, links |
| `--color-accent-green` | `#22c55e` | `#22c55e33` | Success states |
| `--color-accent-orange` | `#f97316` | `#f9731633` | Warning states |
| `--color-accent-red` | `#ef4444` | `#ef444433` | Error states, destructive actions |

### Border Colors

| Token | Value | Usage |
|-------|-------|-------|
| `--color-border-primary` | `#2a2a3a` | Primary borders, cards |
| `--color-border-secondary` | `#3a3a4a` | Secondary borders, inputs |

---

## Typography Tokens

### Font Families

| Token | Value |
|-------|-------|
| `--font-sans` | `system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif` |
| `--font-mono` | `ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, monospace` |

### Type Scale

| Token | Size | Line Height | Letter Spacing | Usage |
|-------|------|-------------|----------------|-------|
| `--text-h1` | `48px` | `1.1` | `-0.02em` | Page titles |
| `--text-h2` | `36px` | `1.2` | `-0.01em` | Section headers |
| `--text-h3` | `28px` | `1.3` | - | Subsection headers |
| `--text-h4` | `22px` | `1.4` | - | Card titles |
| `--text-h5` | `18px` | `1.5` | - | Small headers |
| `--text-h6` | `16px` | `1.5` | - | Labels |
| `--text-body` | `16px` | `1.6` | - | Body text |
| `--text-body-sm` | `14px` | `1.5` | - | Small body text |
| `--text-caption` | `12px` | `1.5` | - | Captions, metadata |

### Typography Utility Classes

```css
.text-h1 { font-size: var(--text-h1); line-height: var(--text-h1-line); letter-spacing: var(--text-h1-tracking); }
.text-h2 { font-size: var(--text-h2); line-height: var(--text-h2-line); letter-spacing: var(--text-h2-tracking); }
.text-h3 { font-size: var(--text-h3); line-height: var(--text-h3-line); }
.text-h4 { font-size: var(--text-h4); line-height: var(--text-h4-line); }
.text-h5 { font-size: var(--text-h5); line-height: var(--text-h5-line); }
.text-h6 { font-size: var(--text-h6); line-height: var(--text-h6-line); }
.text-body { font-size: var(--text-body); line-height: var(--text-body-line); }
.text-body-sm { font-size: var(--text-body-sm); line-height: var(--text-body-sm-line); }
.text-caption { font-size: var(--text-caption); line-height: var(--text-caption-line); }
```

---

## Spacing Tokens

| Token | Value | Rem Equivalent |
|-------|-------|----------------|
| `--space-1` | `4px` | `0.25rem` |
| `--space-2` | `8px` | `0.5rem` |
| `--space-3` | `12px` | `0.75rem` |
| `--space-4` | `16px` | `1rem` |
| `--space-5` | `20px` | `1.25rem` |
| `--space-6` | `24px` | `1.5rem` |
| `--space-8` | `32px` | `2rem` |
| `--space-10` | `40px` | `2.5rem` |
| `--space-12` | `48px` | `3rem` |
| `--space-16` | `64px` | `4rem` |
| `--space-20` | `80px` | `5rem` |

---

## Border Radius Tokens

| Token | Value | Usage |
|-------|-------|-------|
| `--radius-sm` | `4px` | Small elements, badges |
| `--radius-md` | `8px` | Buttons, inputs |
| `--radius-lg` | `12px` | Cards, modals |
| `--radius-xl` | `16px` | Large cards, panels |
| `--radius-2xl` | `24px` | Hero elements |
| `--radius-full` | `9999px` | Pills, avatars |

---

## Shadow Tokens

| Token | Value | Usage |
|-------|-------|-------|
| `--shadow-sm` | `0 1px 2px 0 rgb(0 0 0 / 0.05)` | Subtle elevation |
| `--shadow-md` | `0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)` | Cards, dropdowns |
| `--shadow-lg` | `0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)` | Elevated cards |
| `--shadow-xl` | `0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)` | Modals, drawers |
| `--shadow-glow` | `0 0 20px rgb(139 92 246 / 0.3)` | Focus rings, accent highlights |

---

## Z-Index Tokens

| Token | Value | Usage |
|-------|-------|-------|
| `--z-dropdown` | `100` | Dropdown menus |
| `--z-sticky` | `200` | Sticky headers, sidebars |
| `--z-modal-backdrop` | `300` | Modal backdrops |
| `--z-modal` | `400` | Modal content |
| `--z-popover` | `500` | Popovers, tooltips |
| `--z-tooltip` | `600` | Tooltips |
| `--z-toast` | `700` | Toast notifications |

---

## Transition Tokens

| Token | Value | Usage |
|-------|-------|-------|
| `--transition-fast` | `150ms ease` | Hover states, simple transitions |
| `--transition-normal` | `200ms ease` | Standard animations |
| `--transition-slow` | `300ms ease` | Complex animations, drawers |

---

## Breakpoint Tokens

| Token | Value | Tailwind Equivalent |
|-------|-------|---------------------|
| `--bp-sm` | `640px` | `sm` |
| `--bp-md` | `768px` | `md` |
| `--bp-lg` | `1024px` | `lg` |
| `--bp-xl` | `1280px` | `xl` |
| `--bp-2xl` | `1536px` | `2xl` |

**Responsive Breakpoints (8 total):**
- `xs`: `< 640px` (mobile portrait)
- `sm`: `≥ 640px` (mobile landscape)
- `md`: `≥ 768px` (tablet)
- `lg`: `≥ 1024px` (desktop)
- `xl`: `≥ 1280px` (large desktop)
- `2xl`: `≥ 1536px` (ultrawide)

---

## Component Dimension Tokens

| Token | Value | Usage |
|-------|-------|-------|
| `--sidebar-width-expanded` | `256px` | Sidebar expanded width |
| `--sidebar-width-collapsed` | `64px` | Sidebar collapsed width |
| `--topbar-height` | `56px` | Top bar height |
| `--modal-max-width-sm` | `384px` | Small modal |
| `--modal-max-width-md` | `448px` | Medium modal |
| `--modal-max-width-lg` | `512px` | Large modal |
| `--modal-max-width-xl` | `576px` | Extra large modal |
| `--modal-max-width-full` | `896px` | Full-width modal |

---

## Usage Guidelines

### In CSS

```css
.my-component {
  background-color: var(--color-bg-secondary);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
  box-shadow: var(--shadow-md);
  transition: all var(--transition-normal);
}

.my-component:hover {
  background-color: var(--color-bg-hover);
  box-shadow: var(--shadow-lg);
}
```

### In Tailwind (via CSS variables)

```html
<div class="bg-[var(--color-bg-secondary)] rounded-[var(--radius-lg)] p-[var(--space-4)] shadow-[var(--shadow-md)] transition-all duration-[var(--transition-normal)]">
  Content
</div>
```

### In React Components

```tsx
// Using the design tokens directly in style props
<div style={{
  backgroundColor: 'var(--color-bg-secondary)',
  borderRadius: 'var(--radius-lg)',
  padding: 'var(--space-4)',
  boxShadow: 'var(--shadow-md)',
  transition: 'all var(--transition-normal)',
}}>
  Content
</div>
```

### Component Utility Classes (from index.css)

The following utility classes are available in `src/index.css`:

- **Buttons**: `.btn`, `.btn-primary`, `.btn-secondary`, `.btn-ghost`, `.btn-danger`, `.btn-sm`, `.btn-lg`, `.btn-icon`
- **Cards**: `.card-elevated`, `.card-outlined`, `.card-filled`
- **Inputs**: `.input`, `.textarea`, `.label`, `.error-text`, `.helper-text`
- **Typography**: `.text-h1` through `.text-h6`, `.text-body`, `.text-body-sm`, `.text-caption`
- **Animations**: `.animate-in`, `.fade-in`, `.slide-in-from-right`, `.slide-out-to-right`, `.zoom-in-95`
- **Layout**: `.flex-center`, `.flex-between`, `.truncate-multiline`
- **Glass morphism**: `.glass`, `.glass-dark`

### Accessibility

All tokens respect `prefers-reduced-motion`:

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

Focus states use `--color-accent-purple` for consistent keyboard navigation:

```css
:focus-visible {
  outline: 2px solid var(--color-accent-purple);
  outline-offset: 2px;
}
```

---

## Theming

To implement custom themes, override the CSS variables at the `:root` level or on a specific container:

```css
:root {
  /* Custom brand colors */
  --color-accent-purple: #your-brand-color;
  --color-accent-purple-light: #your-brand-color33;
}

.dark-theme {
  --color-bg-primary: #000000;
  --color-bg-secondary: #111111;
  --color-text-primary: #ffffff;
}
```

---

## File Locations

- **Source**: `src/index.css` (lines 9-125)
- **Tailwind Config**: `tailwind.config.js` (references CSS variables)
- **Component Utilities**: `src/index.css` (lines 197-537)

---

*Last updated: 2026-12-06*
*Version: 1.0.0*