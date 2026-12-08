# DARKMIND — Unified Project

**NOT APPROVED FOR PRODUCTION.** A successful PostgreSQL 17 test-stack run is necessary but not sufficient.

Consolidated from:
- Architecture Bible: `DARKMIND_Architecture_Bible_Phase0_3_10_REPAIRED_STATIC`
- Working Frontend: `DARKMIND_MERGE_WORKING`
- Vision MCP: `vision-mcp/darkmind-vision-mcp`

---

## Quick Start

All commands run from project root:
```powershell
cd D:\AI_Projects\DARKMIND\DARKMIND_MAIN
```

---

## Frontend (React + TypeScript + Vite + Tailwind)

```powershell
# Install dependencies
cd frontend
npm install

# Development server (http://localhost:5173)
npm run dev

# Type checking
npx tsc --noEmit

# Linting
npm run lint

# Production build
npm run build

# Preview production build
npm run preview
```

### Routes
| Path | Page |
|------|------|
| `/` | Dashboard |
| `/workspace` | AI Workspace (Chat) |
| `/darkmind` | Darkmind Hub |
| `/modes` | Modes Gallery |
| `/mode/:modeId` | Mode Workspace |
| `/projects` | Projects |
| `/knowledge` | Knowledge Base |
| `/settings` | Settings |
| `/profile` | Profile |
| `/plugins` | Plugins & MCP |
| `/help` | Help |

---

## Vision MCP (Claude Code → FCC → Nemotron 3.5 Super VL)

### Prerequisites
- FCC running on `http://127.0.0.1:8082`
- Node.js (uses `pi-node` at `C:\Users\Exostrider\AppData\Local\pi-node\current\node.exe`)

### Configuration
Project root `.mcp.json` auto-loads the Vision MCP server.

### Tools Available
| Tool | Description |
|------|-------------|
| `analyze_image` | Analyze local image file (PNG/JPEG/WEBP ≤20MB) |
| `compare_images` | Compare two image files |
| `inspect_ui` | Audit UI screenshot for elements/layout/text |
| `analyze_clipboard` | Analyze Windows clipboard image (Win+Shift+S) |

### Usage in Claude Code
```bash
# Start Claude Code with MCP
cd D:\AI_Projects\DARKMIND\DARKMIND_MAIN
npx.cmd @anthropic-ai/claude-code

# In Claude Code (after Win+Shift+S screenshot):
Use the analyze_clipboard tool from darkmind-vision to analyze the screenshot in my clipboard.

# Or analyze a file:
Use the analyze_image tool from darkmind-vision with image_path "C:\path\to\image.png"
```

### Manual Server Test
```powershell
cd vision-mcp\darkmind-vision-mcp
C:\Users\Exostrider\AppData\Local\pi-node\current\node.exe src\index.js
```

---

## Backend / Database (from Architecture Bible)

```powershell
# Database setup
cd db
# Run migrations (see migrations/ folder)

# Docker Compose (PostgreSQL + test setup) — staged jobs, no abort-on-exit
cd D:\AI_Projects\DARKMIND\DARKMIND_MAIN
$project = "darkmind-p0310-verification"
docker compose -p $project -f docker-compose.test.yml up -d --wait db
docker compose -p $project -f docker-compose.test.yml run --no-deps migrate
# Run this only if migration exited with code 0:
docker compose -p $project -f docker-compose.test.yml run --no-deps tests

# Cleanup after verification
docker compose -p darkmind-p0310-verification -f docker-compose.test.yml down --remove-orphans
```

# Run tests
cd tests
# (test commands depend on framework)
```

---

## Project Structure

```
DARKMIND_MAIN/
├── .mcp.json                    # Vision MCP config for Claude Code
├── .claude/                     # Claude Code settings
├── README.md                    # This file
├── docs/
│   └── architecture/            # Architecture docs (from Architecture Bible)
├── frontend/                    # React/TypeScript frontend (from MERGE_WORKING)
│   ├── src/
│   ├── public/
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   └── ...
├── db/                          # Database schema & seeds
├── migrations/                  # SQL migrations
├── scripts/                     # Utility scripts
├── tests/                       # Test suites
├── phase-0.3.10/                # Phase documentation
├── design/                      # Design assets
├── vision-mcp/
│   └── darkmind-vision-mcp/     # Vision MCP server
│       ├── src/index.js
│       ├── package.json
│       └── tests/
├── reports/                     # Consolidation & audit reports
├── docker-compose.test.yml      # Test Docker setup
├── MANIFEST.sha256              # Original Architecture Bible manifest
├── manifest_architecture_bible.sha256
├── manifest_merge_working.sha256
├── manifest_vision_mcp.sha256
└── *.md                         # Architecture docs (CHANGELOG, ROADMAP, etc.)
```

---

## Key Documentation

| File | Description |
|------|-------------|
| `CHANGELOG.md` | Project changelog |
| `ROADMAP.md` | Development roadmap |
| `SYSTEM_ARCHITECTURE.md` | System architecture overview |
| `DATA_ARCHITECTURE.md` | Data models & schema |
| `SECURITY.md` | Security considerations |
| `MODEL_GATEWAY.md` | Model gateway specification |
| `ORCHESTRATOR.md` | Orchestrator design |
| `DECISIONS.md` | Architectural decisions |
| `VISION.md` | Vision system architecture |
| `frontend/DESIGN_TOKENS.md` | Design token reference |
| `frontend/DARKMIND_UI_UX_BASELINE_REPORT.md` | UI/UX baseline |
| `vision-mcp/darkmind-vision-mcp/VISION_001_IMPLEMENTATION_REPORT.md` | Vision MCP implementation |
| `vision-mcp/darkmind-vision-mcp/VISION_002_ACCEPTANCE_REPORT.md` | Vision MCP acceptance |
| `reports/CONSOLIDATION_001_REPORT.md` | This consolidation report |

---

## Verification Checklist

After setup, verify:

- [ ] `cd frontend && npm run build` — production build succeeds
- [ ] `cd frontend && npm run dev` — dev server starts at http://localhost:5173
- [ ] All routes accessible in browser
- [ ] `npx tsc --noEmit` — no TypeScript errors
- [ ] `npm run lint` — no lint errors
- [ ] Vision MCP server starts: `cd vision-mcp/darkmind-vision-mcp && node src/index.js`
- [ ] `/mcp` in Claude Code shows `darkmind-vision`
- [ ] `analyze_clipboard` works with Win+Shift+S screenshot
- [ ] Docker Compose: `docker-compose -f docker-compose.test.yml up -d`
- [ ] Database migrations apply cleanly

---

## Notes

- **Do not commit** `.mcp.json` if it contains real API keys (currently uses local FCC token `freecc`)
- `node_modules` and `dist` are gitignored — run `npm install` in each package
- Frontend uses `pi-node` Node.js — ensure path is correct in `.mcp.json`
- Architecture Bible frontend backed up at `frontend_arch_bible_backup/` for reference