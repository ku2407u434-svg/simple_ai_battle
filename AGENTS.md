# Workspace Agent Guidelines

When building, designing, reviewing, or deploying the website in this workspace, always check for and follow all relevant installed skills before starting each phase of work.

## Installed Workspace & Plugin Skills to Use

- **UI Design & Visual Craft:**
  - `ui-design` (`.agents/skills/ui-design/SKILL.md`) — Use Uizze MCP (`find_ui_references`, `find_ui_materials`, `get_ui_flow`) to ground layouts, design contracts, components, and interaction states in real product examples before designing or redesigning interfaces.
  - `impeccable` (`.agents/skills/impeccable/SKILL.md`) — Use for frontend design, UX review, hierarchy, layout, typography, color, motion, accessibility, responsive behavior, and visual polish.
- **Engineering & Quality (`pstack` plugin in `.agents/plugins/pstack/skills/`):**
  - Use relevant `pstack` skills as appropriate for architecture, planning, implementation, testing, and cleanup (e.g., `architect`, `tdd`, `typescript-best-practices`, `unslop`, `blast-radius`, `principle-*`).
- **Firebase:**
  - `firebase-basics` — Project selection and CLI setup (always use `npx -y firebase-tools@latest`).
  - `firebase-hosting-basics` / `firebase-app-hosting-basics` — Deploying and configuring static/SPA Hosting or SSR App Hosting.
  - `firebase-auth-basics`, `firebase-firestore`, `firestore-rules-creation`, `firebase-security-rules-auditor`, `firebase-ai-logic-basics`, `firebase-data-connect`, `firebase-remote-config-basics` — Use whichever match the features added to the site.
- **Browser Testing, Performance & Accessibility:**
  - `chrome-devtools`, `a11y-debugging`, `debug-optimize-lcp`, `cookie-debugging`, `memory-leak-debugging` — Use when verifying the running site in the browser, auditing accessibility, or optimizing performance.
- **Design Imports (if using Figma):**
  - `figma-design-to-code`, `figma-implement-motion`, etc.
