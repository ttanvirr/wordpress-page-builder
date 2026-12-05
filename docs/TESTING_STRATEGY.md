# Testing Strategy

A phase or task is **never** complete solely because code compiles. Every feature in WP Page Builder must be verified across automated checks and real WordPress runtime testing on LocalWP.

> **Honesty Rule (`AGENTS.md` Rule 19):** Never report a test as passing unless you actually executed it and observed the passing result. If an environment constraint prevents running a check (such as manual LocalWP browser testing from a headless environment), explicitly state what was **not** run and provide exact verification steps for the user.

---

## 1. Testing Pyramid & Layers

| Layer | Tools (Configured in Phase 01+) | Scope | When to Run |
| :--- | :--- | :--- | :--- |
| **1. Static Analysis & Linting** | `phpcs` (WPCS), `tsc --noEmit`, ESLint | Coding standards, type safety, escaping/sanitization sniffs, unused code | Every task |
| **2. Pure Unit Tests (JS/TS)** | Jest via `@wordpress/scripts` (`wp-scripts test-unit-js`) | Document tree operations, responsive inheritance, TS CSS compiler, undo/redo history, widget schema hydration | Every editor task |
| **3. Pure Unit Tests (PHP)** | PHPUnit | `SchemaValidator`, `DocumentSanitizer`, `CssSanitizer`, `CssCompiler`, `SchemaMigrator`, widget HTML renderers | Every PHP task |
| **4. Cross-Language Parity Tests** | Shared JSON fixtures in `tests/fixtures/` run by both PHPUnit and JS test runner | Guarantees TypeScript editor CSS compiler and PHP frontend `CssCompiler` produce identical rules for every supported style property & breakpoint | Phase 05, 07, 08, 10 |
| **5. Component & Integration Tests** | React Testing Library; PHPUnit WP Integration suite (where WP test lib is available) | EditorShell, Inspector controls, REST API permissions/status codes, post meta round-trips | Phase 02–10 |
| **6. End-to-End & Browser Tests** | Playwright (Phase 10) + Manual LocalWP checklist (Phases 01–10) | Full workflow in real Chrome/Firefox against a live LocalWP WordPress site | Every phase exit gate |

---

## 2. Critical Test Scenarios by Subsystem

### 2.1 Document Model & Layout Engine (Phase 03 & 09)
- Inserting root containers and nested containers up to depth 10.
- Rejecting nesting deeper than depth 10 cleanly without mutating state.
- Moving an element into itself or one of its own descendants (cycle prevention) must fail safely.
- Reordering siblings at index 0, middle, and end without duplicating or dropping IDs.
- Deep-duplicating a nested container must generate fresh unique IDs for every descendant and preserve internal parent/child links.
- Deleting a container must recursively remove all descendant entries from `elements` (zero orphan nodes left behind).
- Undo/Redo across 50+ operations must restore exact state and clear invalid `selectedElementId` references.

### 2.2 Styling Engine & Responsive Inheritance (Phase 05 & 08)
- Validating every allowed CSS property, unit (`px`, `rem`, `em`, `%`, `vw`, `vh`, `unitless`), and color format (`#rgb`, `#rrggbb`, `#rrggbbaa`, `rgb()`, `rgba()`).
- Verifying Desktop → Tablet → Mobile inheritance and explicit override reset.
- Verifying descending media-query emission order (`base` → `max-width: 1024px` → `max-width: 767px`) and exact-range per-device visibility media queries.
- Verifying all generated selectors follow the two-slot contract (`wrapper` `.wppb-doc-{post_id} .wppb-el-{element_id}` vs. widget `inner` target `.wppb-doc-{post_id} .wppb-el-{element_id} {innerSelector}`).

### 2.3 Persistence & REST API (Phase 06)
- Round-trip persistence of documents containing double quotes, backslashes (`\`), newlines (`\n`), HTML entities, and Unicode/emoji (verifying `wp_slash()` prevents JSON corruption in `update_post_meta()`).
- Permission matrix verification:
  - Unauthenticated visitor → `401`
  - Subscriber → `403`
  - Contributor / Author accessing someone else's page → `403`
  - Editor / Administrator with missing/invalid nonce → `403`
  - Authorized Editor / Administrator with valid nonce → `200`
- Invalid payloads (missing `schemaVersion`, unknown widget type, invalid element ID format, cyclic parent references, oversized payload) → `400` with structured error response.

### 2.4 Security & Untrusted Input Tests (Phases 04, 05, 06, 07, 10)
- **XSS in widget fields:** `<script>alert(1)</script>`, `<img src=x onerror=alert(1)>`, `" onmouseover="alert(1)` in Heading, Text, Button label, Image alt/caption, Icon Box.
- **URL scheme injection:** `javascript:alert(1)`, `data:text/html,...`, `vbscript:...` in Heading link, Image link, Button URL, Video URL, Background Image URL.
- **Video embed abuse:** Non-allowlisted embed domains must be rejected (only YouTube, Vimeo, or local WordPress Media MP4/WebM allowed).
- **CSS injection:** Values containing `;`, `}`, `</style><script>`, `expression(...)`, `url(javascript:...)`, `@import`, background-image URLs containing `") ; }`, or unallowlisted properties must be stripped or rejected.
- **Tampered database meta:** Manually corrupting `_wppb_document` in the database (invalid JSON, raw script tag inside stored JSON, circular parent IDs) must still render safely on the public frontend with zero XSS and zero PHP fatals.

### 2.5 Frontend Rendering & Theme Compatibility (Phase 07 & 10)
- Inspect public page DOM & Network panel:
  - Zero `react`, `react-dom`, `editor.js`, or unnecessary plugin JS loaded.
  - Only scoped `frontend-base.css` + inline `.wppb-doc-{id}` CSS loaded.
- Test on **at least two standard WordPress themes**:
  1. A modern Block Theme (e.g., Twenty Twenty-Four or Twenty Twenty-Five).
  2. A standard Classic Theme (e.g., Twenty Twenty-One or Astra).
- Verify active theme header, nav menu, footer, and non-builder posts remain visually untouched.
- Verify `ContentFilter` does not inject stray `wpautop` `<p>`/`<br>` tags and does not corrupt archive loops, excerpts, or RSS feeds (`is_singular() && is_main_query() && in_the_loop()` guard).
- Verify WordPress Draft Preview (`get_preview_post_link`) renders saved draft builder pages properly for authorized users, and publishing from the editor transitions draft → published cleanly (respecting `publish_pages` capability).

---

## 3. LocalWP Manual Testing Workflow

Every phase that touches WordPress runtime, admin UI, REST endpoints, or frontend output must be verified against a LocalWP site using this repeatable protocol:

1. **Environment Setup:**
   - LocalWP site running PHP 8.1+ (and spot-checked on PHP 8.2/8.3 in Phase 10) and WordPress 6.5+.
   - `WP_DEBUG`, `WP_DEBUG_LOG`, and `SCRIPT_DEBUG` enabled in `wp-config.php`.
   - Repository symlinked into `wp-content/plugins/wp-page-builder/` with fresh production build (`npm run build`).
2. **Smoke Verification Checklist:**
   - [ ] Plugin activates and deactivates cleanly with zero entries added to `wp-content/debug.log`.
   - [ ] Browser DevTools Console shows zero JS errors or uncaught warnings in both Editor and Frontend.
   - [ ] Browser Network panel confirms `200 OK` on `wppb/v1` endpoints and zero editor assets on public pages.
   - [ ] Create/edit page, save, hard-refresh editor (`Ctrl+Shift+R`), confirm exact state restoration.
   - [ ] View published page in an incognito/logged-out browser window at Desktop (`1280px`), Tablet (`768px`), and Mobile (`375px`) viewports.
   - [ ] View a normal non-builder WordPress page/post to confirm zero side effects.

---

## 4. Test Matrix Targets (Phase 10 Release Gate)

Before marking Milestone 1 (MVP) complete:
- **PHP Versions:** PHP 8.1 and PHP 8.2/8.3 (via LocalWP PHP version switcher and/or CI).
- **WordPress Versions:** WordPress 6.5+ and latest stable 6.x.
- **Themes:** At least 1 default Block Theme + 1 Classic Theme.
- **Browsers:** Latest Chrome + Firefox (and Safari/Edge if available on test machine).
- **Scale Smoke Test:** A page with 50+ elements across nested containers saves cleanly, edits responsively without lag, and renders quickly on the frontend.
