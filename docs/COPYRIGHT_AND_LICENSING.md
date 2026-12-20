# Copyright, Originality, and Licensing

> **Important Legal Disclaimer:** This document establishes engineering governance, originality guardrails, and licensing assumptions for the project. **It is not legal advice.** Before commercial launch, public WordPress.org submission, or trademark registration, all licensing terms, brand names, and third-party notices must be reviewed by qualified legal counsel.

---

## 1. Strict Originality & Clean-Room Engineering Policy

WP Page Builder is an **original, independently engineered** WordPress plugin. While inspired by the general product category of visual website builders, it is **not** a fork, derivative, or clone of Elementor, Elementor Pro, or any other page builder.

### 1.1 Strictly Prohibited Actions
Contributors and AI coding agents must **never**:
1. Copy, adapt, translate, or port PHP, JavaScript, TypeScript, CSS, or JSON schema code from Elementor, Elementor Pro, or any proprietary/third-party page builder.
2. Decompile, reverse engineer, or inspect proprietary/minified bundles to replicate implementation details or algorithms.
3. Copy proprietary icons, SVGs, illustrations, logos, color palettes, panel chrome, CSS class hierarchies, or distinctive visual UI layouts.
4. Copy proprietary page templates, starter layouts, widget presets, or marketing copy.
5. Use another vendor's trademarks, product names, or confusingly similar variations in code, UI, docs, or package metadata.

### 1.2 Permitted Practices
- Consulting official WordPress Developer Resources (`developer.wordpress.org`), WordPress Core APIs, W3C web standards (HTML, CSS Flexbox, ARIA), and React/TypeScript official documentation.
- Implementing standard, non-proprietary visual editing concepts (drag-and-drop canvas, inspector panels, responsive breakpoints, flexbox controls, undo/redo) through our own original design, data structures, and code.
- Using well-maintained open-source libraries with verified compatible licenses, properly tracked in the ledger below.

---

## 2. Branding & Trademark Clearance Checklist

"WP Page Builder" (`wp-page-builder`) is a **provisional working name only** (`ADR-001`). Note also that the WordPress Foundation restricts the use of `"WordPress"` in domain names and enforces trademark rules around `"WP"` in certain contexts.

Before selecting a final commercial brand name and publishing the plugin, the project owner must complete:
- [ ] WordPress.org Plugin Directory slug availability check (`https://wordpress.org/plugins/<slug>/`).
- [ ] USPTO / EUIPO / relevant national trademark database clearance search in software classes (Class 9 / Class 42).
- [ ] WordPress Foundation Trademark Policy review (`https://wordpressfoundation.org/trademark-policy/`).
- [ ] Domain name, GitHub org/repo, and social handle conflict check.
- [ ] Dedicated rename task (updating plugin header, slug, text domain, display strings, and documentation) prior to first public release.

---

## 3. Software Licensing Posture

### 3.1 Recommended Plugin License: `GPL-2.0-or-later`
WordPress itself is licensed under the **GNU General Public License v2.0 or later (`GPL-2.0-or-later`)**. Because WordPress plugins call WordPress PHP APIs directly—and WordPress.org requires all hosted plugins (including PHP, JS, CSS, and bundled assets) to be GPLv2-or-later compatible—the recommended license for this plugin codebase is **`GPL-2.0-or-later`**.

### 3.2 License Compatibility Rules for Dependencies
Every third-party library or asset added to this repository **must** be compatible with `GPL-2.0-or-later`:

| License | Compatibility with `GPL-2.0-or-later` | Policy for This Project |
| :--- | :--- | :--- |
| **MIT**, **ISC**, **BSD-2-Clause**, **BSD-3-Clause**, **0BSD**, **CC0** | Compatible with GPLv2 and GPLv3 | **Preferred** for runtime dependencies, icons, and assets. |
| **GPL-2.0-or-later** | Fully compatible | **Allowed** (standard WordPress ecosystem). |
| **Apache-2.0** | Compatible with GPLv3 (not GPLv2-only); combining triggers GPLv3 terms for the combined work | **Avoid unless necessary**; requires explicit review before adding (see `ADR-005`). |
| **LGPL / MPL-2.0 / GPL-3.0-only** | Conditional / restricts GPLv2 compatibility | **Requires explicit approval & legal review** before adding. |
| **Proprietary / CC-BY-NC / Custom Source-Available / Unlicensed** | Incompatible | **Strictly Prohibited.** |

### 3.3 Commercialization & Legal Review Items *(Flagged for Counsel)*
- **Dual / Commercial Distribution Model:** If a future Pro add-on is sold commercially, verify how WordPress's GPL expectations apply to PHP/JS code vs. SaaS services, trademark rights, support/update subscriptions, and non-code assets.
- **Third-Party Attribution Notice:** Generate a `THIRD_PARTY_NOTICES.md` file during Phase 10 listing all bundled runtime npm/Composer packages and icon sets with their exact license texts.
- **No Unfounded Legal Claims:** Neither documentation nor marketing copy may claim the product is "100% legally risk-free" without formal legal clearance.

---

## 4. Third-Party Dependencies & Assets Ledger

> **Maintenance Rule:** Every time a runtime dependency, dev tool, icon pack, or media asset is added or modified (starting in Phase 01), update this ledger in the same task.

### 4.1 Planned Runtime Dependencies *(Not Installed Yet — Phase 00)*

| Package / Asset | Role | Planned Phase | Expected License | Attribution Required | Modifications | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| WordPress Core (`react`, `react-dom`, `wp-api-fetch`, `wp-i18n`, `wp-media`) | Externalized via `@wordpress/scripts` (not bundled) | Phase 01 | GPL-2.0-or-later | Standard WP runtime | None | Planned |
| `zustand` | Editor client state management (`5.1.0`) | Phase 02 | MIT | Retain MIT license notice | None | Installed (`package.json`, `P02-T02`) |
| `@dnd-kit/core` (`6.3.1`; transitive `@dnd-kit/utilities` `3.2.2`, `@dnd-kit/accessibility` `3.1.1`) | Cross-iframe drag-and-drop engine (bundled in editor JS) | Phase 02 / 03 | MIT | Retain MIT license notice | None | Installed (`package.json`, `ADR-005` accepted in `P02-T01`) |
| `@tiptap/react`, `@tiptap/starter-kit`, `@tiptap/extension-underline`, `@tiptap/extension-link` *(see `ADR-011`)* | Scoped rich-text editor for `text` widget | Phase 04 | MIT | Retain MIT license notice | Configured to strict `wp_kses` tag subset | Planned |
| `lucide-react` (`1.94.0`) + 24 curated Lucide SVG paths in `includes/Widgets/IconRegistry.php` | Editor UI icons (bundled, tree-shaken) and server-side curated SVG icon registry (`ADR-007`) | Phase 02 / 04 | ISC | Retain ISC license notice | Curated 24-icon subset extracted from `lucide-react` | Installed (`package.json`, `P02-T02`, `P04-T01`) |

### 4.2 Development-Only Tooling *(Not Bundled in Release Zip)*

| Tool | Installed / Configured Version | Role | Phase | Verified License | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `@wordpress/scripts` | `30.27.0` | Webpack build, TypeScript, ESLint, Prettier, Jest (`wp-scripts test-unit-js`), `.asset.php` extraction | Phase 01 | `GPL-2.0-or-later` | Installed (`package.json`) |
| `@wordpress/i18n` | `5.26.0` | Type definitions & Jest mock support (externalized to WP core `wp-i18n` at runtime) | Phase 01 | `GPL-2.0-or-later` | Installed (`package.json`) |
| `react` / `react-dom` | `18.3.1` | Local Jest/RTL testing (externalized to WP core React at runtime) | Phase 01 | `MIT` | Installed (`package.json`) |
| `@types/react` / `@types/react-dom` / `@types/jest` | `18.3.32` / `18.3.7` / `29.5.14` | TypeScript ambient types | Phase 01 | `MIT` | Installed (`package.json`) |
| `typescript` | `5.9.3` | Static type checking (`tsc --noEmit`) | Phase 01 | `Apache-2.0` (dev-only) | Installed (`package.json`) |
| `@testing-library/react` / `@testing-library/jest-dom` | `16.3.3` / `6.9.1` | React component testing with `@wordpress/scripts` Jest | Phase 01 | `MIT` | Installed (`package.json`) |
| `phpunit/phpunit` | `^10.5` | PHP unit & integration tests | Phase 01 | `BSD-3-Clause` *(expected)* | Configured (`composer.json`, pending `composer install`) |
| `squizlabs/php_codesniffer` + `wp-coding-standards/wpcs` + `dealerdirect/phpcodesniffer-composer-installer` | `^3.10` / `^3.1` / `^1.0` | WordPress Coding Standards linting | Phase 01 | `BSD-3-Clause` / `MIT` *(expected)* | Configured (`composer.json`, pending `composer install`) |
| `@playwright/test` | — | End-to-end browser tests | Phase 10 | `Apache-2.0` (dev-only) | Planned |
