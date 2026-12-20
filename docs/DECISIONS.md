# Architectural Decisions & Pending Choices

This document tracks significant product and technical decisions using lightweight Architecture Decision Records (ADRs), along with unresolved questions that require user confirmation or technical spikes before implementation locks them in.

> **Governance Rule (`AGENTS.md` Rule 16 & 17):** Do not silently reverse an Accepted ADR. If implementation reveals a blocking issue, propose a superseding ADR and obtain approval first.

---

## 1. Architecture Decision Records (ADRs)

### ADR-001: Provisional Working Name and Branding Namespace
- **Status:** Accepted *(Provisional — Subject to Trademark Clearance)*
- **Context:** Code and docs need consistent namespaces, slugs, meta keys, and CSS prefixes before Phase 01 begins, but final commercial brand naming requires trademark and WordPress.org slug clearance.
- **Decision:** Use working name **WP Page Builder**, plugin slug/text-domain `wp-page-builder`, PHP namespace `WPPB\`, constant prefix `WPPB_`, hook prefix `wppb_`, post meta prefix `_wppb_`, REST namespace `wppb/v1`, and CSS prefixes `wppb-` / `wppb-editor-`.
- **Consequences:** Enables clean, contradiction-free engineering from Phase 01 onward while keeping a single planned pre-release rename pass once a trademarked commercial name is chosen.

---

### ADR-002: Standalone React + TypeScript Editor Independent of Gutenberg
- **Status:** Accepted
- **Context:** Building on Gutenberg's `@wordpress/block-editor` constrains layout container UX, drag-and-drop interactions, responsive per-breakpoint styling, and document serialization (`<!-- wp:... -->`).
- **Decision:** Build an independent full-viewport React + TypeScript editor launched at `wp-admin/admin.php?action=wppb_edit&post={id}` (via WordPress's `admin_action_wppb_edit` hook). Leave Gutenberg / Classic Editor untouched for posts where `_wppb_enabled` is not `'1'`.
- **Consequences:** Full UX and schema ownership; avoids fighting Gutenberg internals; requires building our own clean editor shell and WordPress Media Library (`wp.media`) bridge.

---

### ADR-003: Server-Side PHP Frontend Rendering with Zero Editor JS
- **Status:** Accepted
- **Context:** Loading React or editor runtime scripts on public pages harms Core Web Vitals, inflates page weight, and risks JS conflicts with themes/plugins.
- **Decision:** Render public pages 100% server-side in PHP via `the_content` filter, paired with deterministic server-compiled scoped CSS attached via `wp_add_inline_style()`. Never enqueue React or editor scripts on the public frontend.
- **Consequences:** Fast, SEO-friendly, accessible public HTML with zero unnecessary JS. Requires maintaining CSS compilation parity between TypeScript (editor live preview) and PHP (frontend renderer), enforced via shared JSON-to-CSS fixture tests.

---

### ADR-004: Build System — `@wordpress/scripts` Over Custom Vite Setup
- **Status:** Accepted *(Recommended for MVP)*
- **Context:** LocalWP uses custom `.local` domains and optional local HTTPS, where Vite dev-server HMR proxies frequently introduce CORS/TLS friction. WordPress plugins also benefit from WordPress's built-in `react`, `react-dom`, `wp-api-fetch`, and `wp-i18n` externals.
- **Decision:** Use `@wordpress/scripts` for MVP bundling, TypeScript compilation, `.asset.php` dependency extraction, and WordPress ESLint/Prettier alignment.
- **Consequences:** Zero custom build/HMR plumbing for LocalWP and WordPress.org-aligned output. Slightly slower incremental rebuilds than Vite; clean `src/` imports preserve a low-friction future migration path to Vite if needed.

---

### ADR-005: Same-Origin Scaled Iframe Canvas + Drag-and-Drop Library Validation
- **Status:** Accepted *(Validated by `P02-T01` Spike)*
- **Context:** Rendering the editing canvas inside a same-origin `<iframe>` via `ReactDOM.createPortal` provides true CSS `@media` query previews and rock-solid style isolation between editor chrome and page content. On `1280px`–`1440px` laptops, side panels (`560px`) leave `< 1025px` for the center stage, so Desktop mode must render at a virtual `1280px` width scaled with CSS `transform: scale(...)` to avoid triggering Tablet/Mobile media queries. Dragging items from the parent window into a scaled `<iframe>` requires reliable coordinate translation.
- **Decision:**
  - Use a same-origin `about:blank` `<iframe>` canvas mounted via `ReactDOM.createPortal`, with automatic fit-to-stage scaling in Desktop mode (`1280px` virtual width) and collapsible side panels.
  - Use **`@dnd-kit/core` (`6.3.1`, MIT)** for spotless `GPL-2.0-or-later` compatibility, paired with the validated bridge in `src/canvas/iframeCoordinates.ts` and `src/canvas/iframeDndBridge.ts`:
    1. **Plain enumerable `ClientRect` measurements (`toClientRect`):** Never return native `DOMRect` instances from `measuring.*.measure`, because `DOMRect` getters are non-enumerable and `@dnd-kit/core`'s `{ ...rect }` spread yields `{}` in real browsers (even though jsdom's plain-object fallback masks it).
    2. **Scaled coordinate bridge (`ScaledIframePointerSensor`):** Translate `pointerdown`/`pointermove` coordinates from iframe-local CSS pixels into parent-viewport space via `iframeToParentPoint()` and attach listeners to both originating and parent documents.
    3. **Parent drag shield & scroll sync:** Render an invisible pointer-capture shield over the iframe strictly during parent-originated drags, use `nestedPointerWithin` (preferring highest `data.depth` then smallest area) for nested containers, and trigger `measureDroppableContainers()` on iframe scroll.
- **Validation Evidence (`P02-T01`):**
  - Real Chrome tests passed Desktop `1280px` at `73%` scale staying `>1024px` (`matchMedia`), Tablet `<=1024px`, Mobile `<=767px`, Parent → Iframe (`zone-a`), Iframe → Iframe nested reparenting (`item-3` → `zone-nested`), Parent → Nested (`zone-nested` at `100%`), and Parent → Scrolled below-fold (`zone-c` at `100%`).
  - *Caveat:* Automated `mcp_chrome_devtools_drag` adds unscaled `y` offsets inside CSS-transformed iframes, so manual human pointer drag confirmation at scaled Desktop should also be included during Phase 02 LocalWP testing.
- **Consequences:** Resolves the canvas + DnD architecture cleanly with zero Apache-2.0/GPLv3 friction and locks in reusable helpers for `IframeViewport` and Phase 03.

---

### ADR-006: Normalized Versioned JSON Document Schema Stored in Post Meta
- **Status:** Accepted
- **Context:** Visual builders require fast element lookup, safe reparenting, undo/redo snapshots, forward schema migrations, and clean WordPress backup/export compatibility.
- **Decision:**
  - Store documents as versioned JSON (`schemaVersion: "1.0.0"`) using a **normalized element map** (`elements` keyed by ID + `rootIds` + ordered `children` arrays) rather than deeply nested recursive JSON objects.
  - Store serialized JSON in WordPress post meta (`_wppb_document`, wrapped with `wp_slash()` on save), alongside `_wppb_enabled`, `_wppb_schema_version`, and cached `_wppb_compiled_css`.
  - Enforce max nesting depth of **10 levels** and cycle detection on both client and server.
- **Consequences:** O(1) element edits, trivial reparenting, zero custom SQL tables in MVP, native WP export/deletion support. Abstracted behind `DocumentRepository` so a custom table can be added post-MVP without breaking callers.

---

### ADR-007: Curated Built-In SVG Icon Registry (No Arbitrary SVG Uploads in MVP)
- **Status:** Accepted
- **Context:** Allowing users to upload or paste arbitrary `<svg>` markup introduces severe Stored XSS risks (inline `<script>`, `<foreignObject>`, SMIL `onload` handlers).
- **Decision:** Provide a curated, statically verified SVG icon registry (sourced from ISC-licensed Lucide icons) registered in PHP (`IconRegistry`) and exposed by icon ID to the editor. Reject any unrecognized icon ID.
- **Consequences:** Zero SVG XSS surface area, consistent crisp iconography, and minimal frontend payload. Custom SVG uploads remain out of scope for MVP.

---

### ADR-008: Conservative Uninstall Data Retention Policy
- **Status:** Accepted *(Confirmed by user for Phase 01)*
- **Context:** Deleting all `_wppb_document` post meta automatically on plugin uninstall can cause irreversible data loss if a user accidentally deletes and reinstalls the plugin.
- **Decision (Recommended):** On **deactivation**, delete nothing. On **uninstall** (`uninstall.php`), remove plugin-level options/transients and **preserve** post meta (`_wppb_document`) by default unless an explicit opt-in setting ("Remove all page builder data on uninstall") is enabled in a future settings screen.
- **Consequences:** Protects user content from accidental deletion; leaves small dormant post meta entries if the user permanently abandons the plugin without opting into purge.

---

### ADR-009: Responsive Breakpoints & Per-Device Visibility (Desktop-First Inheritance)
- **Status:** Accepted
- **Context:** Standard desktop-first media queries match how most WordPress users design pages first on desktop and refine for tablet and mobile.
- **Decision:** Standardize on three MVP breakpoints:
  - **Desktop:** Default (`> 1024px`, editor virtual viewport `1280px` auto-scaled to fit)
  - **Tablet:** `<= 1024px` (editor preview `768px`)
  - **Mobile:** `<= 767px` (editor preview `375px`)
  - Mobile inherits from Tablet; Tablet inherits from Desktop.
  - Per-device visibility (`hideOnDesktop`, `hideOnTablet`, `hideOnMobile`) is **In Scope** for Phase 08 using exact-range media queries so hiding on Desktop does not unintentionally hide on Mobile.
- **Consequences:** Predictable CSS cascade and unambiguous MVP scope.

---

### ADR-010: MVP Draft, Publish, and Preview Lifecycle
- **Status:** Accepted
- **Context:** WordPress native Preview on an already-published post loads an autosave revision post ID, whereas saving directly to `_wppb_document` on the parent post mutates live content.
- **Decision:**
  - Support explicit **Save Draft** and **Publish** actions for unpublished posts (respecting user `publish_pages` / `publish_post` capability) and **Update** for published posts via `PUT /wppb/v1/documents/{post_id}`.
  - Clicking **Preview** opens `get_preview_post_link( $post_id )` for drafts or `get_permalink( $post_id )` for published posts (reflecting the latest saved `_wppb_document`).
  - Defer staged draft revisions for already-published pages (WordPress revision meta hooking) to post-MVP.
- **Consequences:** Clean, honest MVP publishing and preview workflow without premature WordPress revision-meta complexity.

---

### ADR-011: Rich Text Editing (`text` Widget) — TipTap Over Raw `contentEditable`
- **Status:** Accepted
- **Context:** The `text` widget requires formatted paragraphs, bold, italic, underline, links, and ordered/unordered lists. Raw `contentEditable` creates severe cross-browser selection, paste-sanitization, and undo bugs, while WordPress's legacy TinyMCE carries heavy global/jQuery coupling.
- **Decision:** Use **TipTap** (`@tiptap/react`, `@tiptap/starter-kit`, `@tiptap/extension-underline`, `@tiptap/extension-link` — all MIT-licensed) configured with a minimal extension set matching the PHP `wp_kses` tag allowlist.
- **Consequences:** Reliable rich-text UX, clean HTML output, spotless MIT/GPLv2+ compatibility, and zero TinyMCE legacy overhead.

---

### ADR-012: JavaScript Unit Test Runner — Jest via `@wordpress/scripts`
- **Status:** Accepted
- **Context:** Hedging between Vitest and Jest adds configuration overhead because `@wordpress/scripts` already bundles Jest (`wp-scripts test-unit-js`).
- **Decision:** Use **Jest via `@wordpress/scripts` (`wp-scripts test-unit-js`) + `@testing-library/react`** for all JS/TS unit and component tests.
- **Consequences:** Single unified build and test toolchain with zero extra Vite configuration.

---

### ADR-013: Minimum Supported WordPress Version — WordPress `6.6+`
- **Status:** Accepted *(Approved by user prior to `P01-T02`)*
- **Context:** `@wordpress/scripts` v30 compiles modern React JSX using the automatic runtime (`react/jsx-runtime`), emitting `'react-jsx-runtime'` in `build/editor.asset.php`. WordPress Core introduced the `react-jsx-runtime` script handle in **WordPress 6.6**.
- **Decision:** Set the minimum supported WordPress version to **`6.6+`** (keeping **PHP `8.1+`**), following standard commercial WordPress plugin support windows ("L-2" major releases) while avoiding custom Babel/webpack overrides.
- **Consequences:** Clean zero-override `@wordpress/scripts` builds, tiny editor bundles, and full compatibility with active LocalWP and maintained WordPress sites.

---

## 2. Pending Decisions Register (Awaiting User Input / Future Gate)

| ID | Topic | Recommended Default | Decision Needed By |
| :--- | :--- | :--- | :--- |
| **PD-01** | Final commercial product name, plugin slug, and domain (trademark cleared) | Keep provisional `WP Page Builder` / `wp-page-builder` through MVP; rename before public launch *(Confirmed for MVP)* | Before public release |
| **PD-02** | `post_content` behavior when saving a builder page | Keep `_wppb_document` as source of truth and leave original `post_content` untouched (or optionally write clean stripped fallback HTML for SEO/deactivation resilience) | Phase 06 (Persistence) |
| **PD-03** | Supported post types in MVP | **Resolved:** Enable `page` by default, filterable via `wppb_supported_post_types` (implemented in `P01-T01`) | Resolved (`P01-T01`) |
| **PD-04** | Cross-iframe DnD validation (`ADR-005`) | **Resolved:** Validated `@dnd-kit/core` (`6.3.1`, MIT) + scaled same-origin iframe via `toClientRect`, `ScaledIframePointerSensor`, parent drag shield, and `nestedPointerWithin` (`P02-T01`) | Resolved (`P02-T01`) |
| **PD-05** | Uninstall data retention policy (`ADR-008`) | **Resolved:** Preserve `_wppb_document` post meta on uninstall by default; clean up plugin options/transients (implemented in `P01-T01`) | Resolved (`P01-T01`) |
| **PD-06** | Page template width / full-width canvas mode | Render inside active theme's `the_content` container by default in MVP; evaluate adding an optional bundled "Blank Canvas" page template in Phase 07/10 | Phase 07 (Frontend Renderer) |
