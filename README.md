# WP Page Builder *(Working Name)*

> **Project Stage:** Phase 01 — Plugin Foundation (`P01-T01` & `P01-T02` Complete; Pending PHP/LocalWP Verification)
> **Note:** "WP Page Builder" (`wp-page-builder`) is a provisional working name. Final commercial branding is pending trademark clearance (see [`docs/DECISIONS.md`](docs/DECISIONS.md#adr-001-provisional-working-name-and-branding-namespace)).

An original, independently engineered visual page builder plugin for WordPress. Designed for commercial viability, clean server-side frontend rendering, strict theme isolation, and long-term extensibility.

---

## What This Project Is

WP Page Builder enables WordPress site creators to visually design pages using nested flexbox containers and an extensible widget library—without hand-writing HTML or CSS—while outputting clean, scoped, server-rendered HTML and CSS on the public website.

### Core Product Principles

- **Original Architecture & Design:** Independently designed editor UX, component architecture, data model, and design system—not a clone of any existing page builder.
- **Zero Frontend Framework Bloat:** The editor runs as an isolated React + TypeScript application inside WordPress Admin; public pages render 100% server-side in PHP with scoped CSS and no required React or frontend JavaScript.
- **Theme-Safe Output:** All generated frontend CSS is strictly scoped to builder documents so active WordPress themes and other plugins are never disrupted.
- **Extensible by Default:** Widgets register through a declarative registry contract so new widgets can be added without modifying editor core code.
- **Security First:** Saved page JSON is treated as untrusted input on both save and render, with strict WordPress capability checks, nonce verification, HTML allowlisting, and CSS property/value validation.

---

## Documentation Index

All project planning, architecture, standards, and governance live in `docs/` and `tasks/`:

| Document | Purpose |
| :--- | :--- |
| [`AGENTS.md`](AGENTS.md) | Mandatory operating rules for AI coding agents and contributors |
| [`docs/PRODUCT_VISION.md`](docs/PRODUCT_VISION.md) | Long-term product identity, target users, and differentiators |
| [`docs/MVP_SCOPE.md`](docs/MVP_SCOPE.md) | Concrete MVP capabilities and explicit non-goals |
| [`docs/TECHNICAL_ARCHITECTURE.md`](docs/TECHNICAL_ARCHITECTURE.md) | System architecture, versioned JSON schema, module boundaries, and tech evaluations |
| [`docs/DEVELOPMENT_ROADMAP.md`](docs/DEVELOPMENT_ROADMAP.md) | 11-phase roadmap (Phase 00–10), dependencies, deliverables, and exit criteria |
| [`docs/CODING_STANDARDS.md`](docs/CODING_STANDARDS.md) | PHP (WPCS), TypeScript/React, CSS, and Git workflow conventions |
| [`docs/UI_UX_GUIDELINES.md`](docs/UI_UX_GUIDELINES.md) | Original editor layout, interaction patterns, visual tokens, and accessibility |
| [`docs/TESTING_STRATEGY.md`](docs/TESTING_STRATEGY.md) | Automated testing layers, security testing, and LocalWP verification workflows |
| [`docs/SECURITY_GUIDELINES.md`](docs/SECURITY_GUIDELINES.md) | Threat model, authorization, sanitization, output escaping, and CSS validation |
| [`docs/COPYRIGHT_AND_LICENSING.md`](docs/COPYRIGHT_AND_LICENSING.md) | Originality rules, GPLv2+ posture, trademark checklist, and dependency ledger |
| [`docs/DECISIONS.md`](docs/DECISIONS.md) | Architecture Decision Records (ADRs) and pending product/technical decisions |
| [`tasks/TASK_TEMPLATE.md`](tasks/TASK_TEMPLATE.md) | Standard specification template for all development tasks |
| [`tasks/TASK_EXECUTION_PROMPT.md`](tasks/TASK_EXECUTION_PROMPT.md) | Reusable prompt for launching future AI coding agent task sessions |
| [`tasks/PHASE_00/README.md`](tasks/PHASE_00/README.md) | Phase 00 planning checklist and completion status |

---

## Planned Target Environment

- **Local Development:** [LocalWP](https://localwp.com/) (standard WordPress site, no core or LocalWP modifications required)
- **WordPress:** 6.6+ (tested on latest 6.x)
- **PHP:** 8.1+
- **Node.js (build tooling only):** 20 LTS+
- **Themes:** Compatible with standard WordPress block themes (e.g., Twenty Twenty-Four / Twenty Twenty-Five) and classic themes

---

## Installing into LocalWP

The plugin can be installed into any LocalWP site without modifying WordPress core or LocalWP settings:

1. Create or open a WordPress site in LocalWP (PHP 8.1+, WordPress 6.6+).
2. Locate the site's plugins directory, typically:
   - macOS: `~/Local Sites/<site-name>/app/public/wp-content/plugins/`
   - Linux: `~/Local Sites/<site-name>/app/public/wp-content/plugins/`
   - Windows: `%USERPROFILE%\Local Sites\<site-name>\app\public\wp-content\plugins\`
3. Either **symlink** this repository into `wp-content/plugins/wp-page-builder` (recommended for active development) or copy a built release zip into `wp-content/plugins/wp-page-builder`:
   ```bash
   ln -s /absolute/path/to/wordpress-page-builder "$HOME/Local Sites/<site-name>/app/public/wp-content/plugins/wp-page-builder"
   ```
4. Install dependencies and build editor assets:
   ```bash
   npm install
   npm run build   # or npm start for watch mode
   ```
   *(Optional for PHP linting/unit tests on your local machine: run `composer install`, then `composer test` and `composer phpcs`. The plugin includes a built-in PSR-4 fallback autoloader so LocalWP activation also works before Composer is installed.)*
5. Open WordPress Admin (`<site-url>/wp-admin/plugins.php`) and activate **WP Page Builder**.

### Development & Verification Scripts
- `npm run build` — Production build (`build/editor.js` + `build/editor.asset.php`)
- `npm start` — Development watch build
- `npm run typecheck` — Strict TypeScript check (`tsc --noEmit`)
- `npm run lint:js` — WordPress ESLint check
- `npm run test:js` — Jest + React Testing Library unit tests
- `composer test` — PHPUnit unit tests (requires PHP 8.1+ & Composer)
- `composer phpcs` — WordPress Coding Standards check (requires PHP 8.1+ & Composer)

---

## Current Roadmap Status

| Phase | Name | Status |
| :--- | :--- | :--- |
| **Phase 00** | Product Planning | Complete |
| **Phase 01** | Plugin Foundation | Implementation Complete (Pending PHP/LocalWP Verification) |
| **Phase 02** | Editor Shell | Not Started |
| **Phase 03** | Layout Engine | Not Started |
| **Phase 04** | Widget System | Not Started |
| **Phase 05** | Styling Engine | Not Started |
| **Phase 06** | Persistence | Not Started |
| **Phase 07** | Frontend Renderer | Not Started |
| **Phase 08** | Responsive Editing | Not Started |
| **Phase 09** | Editing Experience | Not Started |
| **Phase 10** | MVP Stabilization | Not Started |

See [`docs/DEVELOPMENT_ROADMAP.md`](docs/DEVELOPMENT_ROADMAP.md) for detailed deliverables, dependencies, and acceptance gates.

---

## License

Licensing posture is documented in [`docs/COPYRIGHT_AND_LICENSING.md`](docs/COPYRIGHT_AND_LICENSING.md). The recommended license for the WordPress plugin codebase is **GPL-2.0-or-later** (pending final commercial and legal review before public release).
