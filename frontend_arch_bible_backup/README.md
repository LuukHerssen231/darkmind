# DARKMIND Frontend

React + TypeScript + Vite + Tailwind CSS frontend for DARKMIND.

## Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool & dev server
- **Tailwind CSS** - Utility-first styling with custom design tokens
- **Lucide React** - Icon system
- **clsx + tailwind-merge** - Class name utilities

## Design Tokens

All design tokens are defined in `tailwind.config.js`:

- **Colors**: Dark theme with semantic color aliases (`darkmind.bg.primary`, `darkmind.text.primary`, `darkmind.accent.blue`, etc.)
- **Typography**: Inter (sans) + JetBrains Mono (mono) with fluid type scale
- **Spacing**: 4px base unit with named steps
- **Border Radius**: Consistent radius scale
- **Shadows**: Layered elevation system
- **Transitions**: Standardized durations and easings
- **Z-Index**: Semantic layering

## Project Structure

```
frontend/
├── public/                 # Static assets
├── src/
│   ├── components/
│   │   ├── Sidebar/        # Left navigation sidebar
│   │   ├── TopBar/         # Top header with search, notifications, user menu
│   │   └── WorkspaceArea/  # Central content area with view routing
│   ├── lib/
│   │   └── utils.ts        # Utility functions (cn, types)
│   ├── App.tsx             # Root component with layout state
│   ├── main.tsx            # Entry point
│   └── index.css           # Tailwind imports + global styles
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
├── eslint.config.js
└── prettier.config.js
```

## Getting Started

```bash
cd frontend
npm install
npm run dev
```

The dev server starts at `http://localhost:5173`.

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |
| `npm run format` | Format with Prettier |

## Layout Architecture

```
┌─────────────────────────────────────────────────────────────┐
│ Sidebar (fixed)                    │ TopBar (sticky)        │
│                                    ├────────────────────────┤
│  - Brand/logo                      │  - Global search       │
│  - Mode switcher (Workspace/       │  - Notifications       │
│    DARKMIND)                       │  - Theme toggle        │
│  - Primary navigation              │  - User menu           │
│  - Secondary navigation            │                        │
│                                    │ WorkspaceArea          │
│  Collapsible (64px ↔ 256px)        │  - Dashboard           │
│                                    │  - Learning Paths      │
│                                    │  - Projects            │
│                                    │  - Knowledge Base      │
│                                    │  - Settings            │
│                                    │  - Help                │
└─────────────────────────────────────────────────────────────┘
```

## Mode System

Two modes, shared layout:

1. **AI Workspace** - Chat, research, development with model selection
2. **DARKMIND Mode** - Goal-oriented planning, execution, verification

Switch via the mode toggle in the sidebar. Each mode has contextual quick actions and empty states.

## Responsive Behavior

- **Desktop (≥1024px)**: Full sidebar, full top bar, multi-column grids
- **Tablet (768-1023px)**: Full sidebar, compact top bar, stacked grids
- **Mobile (<768px)**: Collapsible sidebar (drawer - TBD), compact top bar, single-column grids

## Accessibility

- Semantic HTML5 landmarks (`<nav>`, `<main>`, `<header>`, `<aside>`)
- ARIA labels and roles on interactive elements
- Focus-visible styles for keyboard navigation
- Color contrast meeting WCAG AA
- Reduced motion support via `prefers-reduced-motion`

## Future Enhancements (Not Implemented)

- [ ] Mobile sidebar drawer
- [ ] Real backend API integration
- [ ] WebSocket for real-time updates
- [ ] Tauri desktop app configuration
- [ ] Theme switching (light/system)
- [ ] Internationalization (i18n)
- [ ] Unit/integration tests (Vitest + React Testing Library)
- [ ] Storybook for component documentation