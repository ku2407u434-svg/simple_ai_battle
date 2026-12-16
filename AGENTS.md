# Workspace Agent Guidelines

When building, designing, reviewing, or deploying the website in this workspace, always check for and follow all relevant installed skills before starting each phase of work.

## Core AI Battle Ground Rules

Source: `pdf/AI-Battle parameters & themes (2).pdf`. Every feature and page built in this repository must satisfy all 10 parameters below:

1. **Multi-Language Support:** Prominent language switcher in the navigation bar supporting at least 2 languages (English + at least one other language, e.g., Hindi). Switching updates headings, buttons, and descriptions without breaking layout.
2. **Accessibility for Indian Users:** Built for assistive technologies and slower connections:
   - Adjustable font size control
   - Dark mode or high-contrast mode toggle
   - Descriptive `alt` text on all images
   - Proper semantic heading hierarchy (`<h1>`, `<h2>`, `<h3>`)
   - Compressed/optimized images for low-bandwidth usage
3. **Login / User Authentication:** Working sign-up and login (via Firebase Auth) supporting username or email + password with password validation, and a clear authenticated state indicator (name, profile section, or dashboard).
4. **Database Integration:** Real data persistence and dynamic retrieval using Cloud Firestore (with secure `firestore.rules`)—e.g., user profiles, submissions, feedback, or domain records.
5. **Multipage Website Structure:** Multiple connected pages (e.g., Home, About/Info, Main Feature, Contact/Form, Auth/Dashboard) with working navigation and zero route errors.
6. **Responsive Design:** Adapts cleanly across mobile phones, tablets, and desktop screens (menus, images, text, and buttons).
7. **Real-World Problem Solution:** Directly solves a real-world problem under the chosen theme, with the main feature demonstrating the solution end-to-end.
8. **Performance Optimization:** Fast loads, minimal/necessary scripts, and compressed media so the site stays fast on slow connections.
9. **API Integration:** At least one live external API (e.g., Weather, Maps, News, or AI API) updating dynamically from user input or external data.
10. **GitHub Connectivity:** Maintain all source code in the connected GitHub repository with meaningful commits showing development progress.

### Eligible Themes (Topic TBD by User)
- Smart Campus Applications
- Event or Club Management Systems
- Health & Wellness Solutions
- Commercial Issues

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
