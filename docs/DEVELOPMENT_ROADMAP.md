# Development Roadmap

WP Page Builder is developed incrementally across **11 phases (Phase 00 through Phase 10)** to reach a commercially solid, tested MVP installable on LocalWP.

> **Governance Rule:** Never skip phases, and never start the next phase until the current phase's acceptance criteria and tests pass and the user approves moving forward.

---

## 1. Phase Dependency Graph

```mermaid
flowchart TD
    P00["Phase 00: Product Planning"] --> P01["Phase 01: Plugin Foundation"]
    P01 --> P02["Phase 02: Editor Shell"]
    P02 --> P03["Phase 03: Layout Engine"]
    P03 --> P04["Phase 04: Widget System"]
    P04 --> P05["Phase 05: Styling Engine"]
    P05 --> P06["Phase 06: Persistence"]
    P06 --> P07["Phase 07: Frontend Renderer"]
    P05 --> P08["Phase 08: Responsive Editing"]
    P07 --> P08
    P03 --> P09["Phase 09: Editing Experience"]
    P06 --> P09
    P08 --> P10["Phase 10: MVP Stabilization"]
    P09 --> P10
```

---

## 2. Detailed Phase Breakdown

### Phase 00 — Product Planning *(Current — Completed)*
- **Objective:** Establish complete project governance, product boundaries, architecture, standards, security model, licensing posture, and task workflow before writing any code.
- **Deliverables:** `AGENTS.md`, `README.md`, `CHANGELOG.md`, `.gitignore`, 10 planning documents in `docs/`, `tasks/TASK_TEMPLATE.md`, and `tasks/PHASE_00/README.md`.
- **Acceptance Criteria:**
  - All 16 planning documents exist, contain substantive project-specific content, and are internally consistent.
  - Zero plugin code, dependencies, or build configs created.
  - Another AI agent can read the repository cold and know exactly how to start Phase 01.

---

### Phase 01 — Plugin Foundation
- **Depends On:** Phase 00
- **Objective:** Create a clean, installable WordPress plugin skeleton with build tooling, PHP autoloading, linters, test harnesses, and WordPress Admin integration.
- **Deliverables:**
  - `wp-page-builder.php` bootstrap file with proper plugin header, version checks (PHP 8.1+, WP 6.5+), and activation/deactivation hooks.
  - `uninstall.php` skeleton respecting the documented data retention policy.
  - Composer PSR-4 autoloading (`WPPB\` → `includes/`), PHPUnit + PHPCS (WPCS) configuration.
  - Node.js / `@wordpress/scripts` + TypeScript + ESLint + Jest (`wp-scripts test-unit-js`) + React Testing Library build and test setup.
  - Admin integration: "Edit with WP Page Builder" row action on Pages list, button in post editor, and authenticated `admin.php?action=wppb_edit&post={id}` endpoint that verifies `edit_post` capability, prints required WordPress asset/media hooks (`wp_enqueue_media()` + footer print hooks), and mounts a minimal React placeholder.
  - Verified LocalWP installation instructions in `README.md`.
- **Acceptance Criteria:**
  - Plugin activates and deactivates cleanly on LocalWP with `WP_DEBUG = true` and zero PHP warnings/notices.
  - `npm run build` produces `build/editor.js` and `build/editor.asset.php` cleanly.
  - Visiting `admin.php?action=wppb_edit&post={id}` renders the mounted React shell for authorized users and returns 403/wp_die for unauthorized users.
  - PHP and JS lint/typecheck/unit test runners execute and pass.

---

### Phase 02 — Editor Shell
- **Depends On:** Phase 01
- **Objective:** Build the visual editor workspace layout, state store skeleton, toolbar, left widget panel, right contextual inspector shell, and isolated iframe canvas frame.
- **Deliverables:**
  - Early technical spike validating `@dnd-kit/core` (MIT) cross-iframe pointer coordinate translation with a scaled same-origin iframe (`ADR-005` resolution) before locking in `IframeViewport`.
  - Original visual design tokens (`src/styles/tokens.css`) adhering to `docs/UI_UX_GUIDELINES.md`.
  - Full-viewport `EditorShell` layout: Top Toolbar, collapsible Left Widget Panel, Central Scaled Iframe Canvas (`ReactDOM.createPortal` into same-origin iframe, virtual `1280px` Desktop width with auto-fit scaling, loading `frontend-base.css` + `canvas-defaults.css`), collapsible Right Inspector Panel.
  - Zustand store skeleton (`document`, `selectedElementId`, `activeDevice`, `isDirty`, `saveStatus`, `postStatus`).
  - Top Toolbar controls: Back to WordPress link, panel collapse toggles, Post Title & status badge, Desktop/Tablet/Mobile viewport toggles (with scale indicator), Preview button, Save Draft / Publish / Update controls (wired to placeholder handler until Phase 06).
  - Empty-canvas onboarding prompt and clean inspector empty state ("Page Settings").
- **Acceptance Criteria:**
  - `ADR-005` cross-iframe drag feasibility is validated and recorded as Accepted in `docs/DECISIONS.md`.
  - Editor renders cleanly at `1280px+` desktop screens without horizontal scrollbars, WP Admin chrome leaks, or Desktop mode accidentally triggering `<= 1024px` media queries.
  - Switching Desktop/Tablet/Mobile resizes the canvas viewport smoothly and collapsing panels updates Desktop auto-fit scale.
  - Styles inside the iframe do not leak into the editor shell, and editor styles do not leak into the iframe.
  - Component tests cover EditorShell rendering, panel toggles, and viewport state changes.

---

### Phase 03 — Layout Engine
- **Depends On:** Phase 02
- **Objective:** Implement the normalized document model, nestable flexbox `Container` element, element selection, and drag-and-drop insertion/reordering/reparenting.
- **Deliverables:**
  - Pure immutable document operations in `src/document/operations.ts` (`insertElement`, `moveElement`, `removeElement`, `duplicateElement`, depth guard max 10, cycle prevention).
  - `Container` element implementation with nested container rendering and flexbox layout support.
  - Drag-and-drop (using the `ADR-005` validated mechanism) from Left Panel into Canvas, reordering within a container, and reparenting between containers with clear visual drop indicators.
  - Canvas selection overlay: click-to-select, hover highlight, element type label, select-parent action, and quick toolbar actions.
- **Acceptance Criteria:**
  - Users can add root containers, nest containers inside containers (blocked cleanly beyond depth 10), reorder elements, and drag elements between containers without state corruption.
  - Document tree invariants (no cycles, valid `parentId` references, no orphan IDs) are enforced and covered by unit tests.
  - Keyboard-accessible selection and clear drop targets verified manually in LocalWP.

---

### Phase 04 — Widget System
- **Depends On:** Phase 03
- **Objective:** Build the extensible dual-side Widget Registry (PHP + TypeScript) and implement all 9 initial MVP widgets plus the curated SVG icon registry.
- **Deliverables:**
  - PHP `WidgetInterface`, `WidgetRegistry` (with `wppb_register_widgets` hook), and `IconRegistry` (curated ISC/MIT SVG icons).
  - TypeScript `widgetRegistry` consuming declarative widget schemas.
  - Schema-driven Inspector **Content** tab controls (text, TipTap rich text editor per `ADR-011`, select, toggle, URL/link, WP Media Library picker via `wp.media`, icon picker).
  - Implementations of all 9 initial widgets (schema + editor preview component):
    1. `heading`
    2. `text`
    3. `image`
    4. `button`
    5. `divider`
    6. `spacer`
    7. `video` (YouTube/Vimeo/WP Media URL allowlist)
    8. `icon`
    9. `icon-box`
- **Acceptance Criteria:**
  - All 9 widgets can be dragged onto the canvas, selected, and edited via the Content tab with live visual updates.
  - Adding a mock 10th widget in a test requires only registering it via the registry API—zero changes to EditorShell, Canvas, or Inspector core.
  - WordPress Media Library modal opens reliably for Image and Video widgets in LocalWP.
  - Unit tests cover registry lookups, default value hydration, and each widget's content schema.

---

### Phase 05 — Styling Engine
- **Depends On:** Phase 04
- **Objective:** Implement the structured style schema, Inspector **Style** tab controls, live editor CSS compiler, and PHP CSS compiler parity.
- **Deliverables:**
  - Inspector **Style** tab controls:
    - Layout & Flexbox (Containers): direction, wrap, justify-content, align-items, gap, align-self.
    - Sizing: width, max-width, min-height.
    - Typography: font family (inherit / system stacks), size, weight, line-height, letter-spacing, transform, alignment.
    - Colors: text color, background color, hover text/background color.
    - Background Image (Containers): WP Media image, size, position, repeat.
    - Spacing: 4-side linked/unlinked margin and padding with units.
    - Borders: style, 4-side width, color, 4-corner radius.
  - TypeScript live style compiler (`src/styling/`) injecting scoped CSS into the canvas iframe using the two-slot (`wrapper` vs. `inner` `styleTargetMap`) selector contract.
  - PHP `CssSanitizer` and `CssCompiler` (`includes/Styles/`) using strict property/unit/value/URL allowlists and the identical `styleTargetMap`.
  - Shared cross-language JSON-to-CSS fixture tests proving TypeScript and PHP produce equivalent rules across wrapper and inner targets.
- **Acceptance Criteria:**
  - Every MVP style control updates the canvas live with scoped selectors.
  - Invalid CSS payloads (e.g., `url(javascript:...)`, `expression()`, unknown properties, unescaped braces) are rejected/stripped by `CssSanitizer` and verified by unit tests.
  - Cross-language parity tests pass for all supported style properties.

---

### Phase 06 — Persistence
- **Depends On:** Phase 05
- **Objective:** Connect the editor to WordPress via the `wppb/v1` REST API with full validation, sanitization, saving, loading, and error handling.
- **Deliverables:**
  - PHP `DocumentRepository` (reading/writing `_wppb_document` and `_wppb_compiled_css` with `wp_slash()`, plus `_wppb_enabled` and `_wppb_schema_version`).
  - PHP `SchemaValidator`, `DocumentSanitizer`, and `SchemaMigrator` skeleton.
  - PHP REST controllers (`DocumentsController`, `WidgetsController`) with strict `permission_callback` (`edit_post` + publish capability check on `draft`→`publish` per `ADR-010`) and nonce enforcement.
  - Editor persistence layer: load document on boot, Save Draft / Publish / Update actions & dirty-state tracking, Preview URL wiring, loading/saving/error notifications, `beforeunload` warning when unsaved changes exist, and "Back to WordPress Editor" mode toggle.
- **Acceptance Criteria:**
  - Saving a complex multi-container page persists cleanly in WordPress post meta; refreshing the browser restores the exact structure, content, and styles (including quotes, newlines, and Unicode characters).
  - Unauthenticated or unauthorized users (e.g., Subscriber, Author on another user's page) receive 401/403 on all `wppb/v1` endpoints.
  - Malformed JSON, cyclic trees, depth > 10, disallowed URLs, and disallowed HTML tags are rejected or sanitized server-side and covered by PHPUnit tests.

---

### Phase 07 — Frontend Renderer
- **Depends On:** Phase 06
- **Objective:** Render saved pages cleanly on the public WordPress website using 100% server-side PHP and scoped CSS with zero editor JavaScript.
- **Deliverables:**
  - Server-side `render()` methods on `Container` and all 9 MVP widgets with strict output escaping (`esc_html`, `esc_attr`, `esc_url`, `wp_kses`).
  - `DocumentRenderer` walking the validated document tree safely (cycle/depth-guarded even on render).
  - `ContentFilter` integrating with `the_content` at late priority (`20`, after `wpautop`) guarded by `is_singular() && is_main_query() && in_the_loop()` when `_wppb_enabled === '1'`.
  - Minimal `assets/css/frontend-base.css` (scoped strictly to `.wppb-document`) + `wp_add_inline_style()` enqueued in `wp_enqueue_scripts` for singular enabled posts.
- **Acceptance Criteria:**
  - Published and previewed builder pages render faithfully on the public site with zero React or editor JS enqueued.
  - Viewing a non-builder page or post is 100% unaffected.
  - Testing against at least two standard themes (e.g., Twenty Twenty-Four / Twenty Twenty-Five and one classic theme) confirms zero CSS leakage into theme header, navigation, or footer.
  - Corrupted or hand-tampered `_wppb_document` meta never triggers PHP fatals or XSS.

---

### Phase 08 — Responsive Editing
- **Depends On:** Phase 05, Phase 07
- **Objective:** Complete end-to-end responsive editing across Desktop, Tablet, and Mobile breakpoints with inheritance indicators and verified frontend media queries.
- **Deliverables:**
  - Breakpoint-aware inspector controls showing inherited values (subtle muted display) vs. explicit device overrides (active badge + one-click reset).
  - Live iframe viewport resizing and responsive style application for Desktop (`>1024px`), Tablet (`<=1024px`), and Mobile (`<=767px`).
  - PHP `CssCompiler` media-query output in descending desktop-first order verified against real browser viewports.
  - Per-device visibility toggles (`hideOnDesktop`, `hideOnTablet`, `hideOnMobile`) compiling to exact-range media queries on frontend and dimmed selectable state in the editor canvas.
- **Acceptance Criteria:**
  - Setting Desktop font size `40px` and Mobile `24px` (with Tablet unset) displays `40px` on Desktop & Tablet and `24px` on Mobile—both inside the editor and on the public site.
  - Resetting a Mobile override immediately restores the inherited value.
  - Automated CSS compilation tests and manual LocalWP responsive DevTools checks pass.

---

### Phase 09 — Editing Experience
- **Depends On:** Phase 03, Phase 06
- **Objective:** Polish day-to-day authoring ergonomics with undo/redo, duplication, deletion, keyboard shortcuts, and clear visual feedback.
- **Deliverables:**
  - Session undo/redo history stack (50+ entries) with debounced grouping for rapid typing/slider edits.
  - Toolbar Undo/Redo buttons with disabled states and tooltips.
  - Element Duplicate (deep-clones container subtrees with regenerated unique IDs) and Delete actions on canvas overlay and inspector.
  - Keyboard shortcut manager (`Ctrl/Cmd+S`, `Ctrl/Cmd+Z`, `Ctrl/Cmd+Shift+Z`/`Ctrl/Cmd+Y`, `Ctrl/Cmd+D`, `Delete`/`Backspace` guarded outside text inputs, `Escape`).
  - Toast notifications for save success/errors and clear empty states.
- **Acceptance Criteria:**
  - Undoing and redoing element insertions, moves, style edits, duplicates, and deletions restores exact document state without corrupting selection.
  - Pressing `Backspace` inside a Heading text field deletes text—never the selected widget.
  - Unit tests cover history stack limits, coalescing, deep-clone ID uniqueness, and shortcut guards.

---

### Phase 10 — MVP Stabilization
- **Depends On:** Phase 08, Phase 09
- **Objective:** Harden security, accessibility, performance, cross-theme compatibility, documentation, and release packaging for Milestone 1 completion.
- **Deliverables:**
  - Full security audit against `docs/SECURITY_GUIDELINES.md` (XSS payloads, CSRF/nonce checks, capability matrix, CSS injection, media/video URL abuse, uninstall cleanup).
  - Compatibility verification across supported PHP (8.1, 8.2, 8.3) and WordPress (6.5+) versions and at least two themes on LocalWP.
  - Accessibility audit of Editor UI (keyboard navigation, ARIA labels, contrast) and frontend output (semantic headings, alt text, focus-visible styles).
  - Performance verification (frontend HTML weight, inline CSS size, zero frontend JS, editor interaction smoothness on a 50+ element page).
  - End-to-end smoke test suite (Playwright or equivalent) + final release build script producing an installable `wp-page-builder.zip` that bundles compiled `build/` assets and production-only `vendor/` autoloader (`composer install --no-dev --optimize-autoloader`) while excluding dev/test files.
  - Complete `README.md`, `CHANGELOG.md`, and third-party license audit in `docs/COPYRIGHT_AND_LICENSING.md`.
- **Acceptance Criteria:**
  - Zero critical or high security findings; zero PHPCS errors; zero TypeScript/ESLint errors.
  - All automated test suites pass.
  - Clean zip installs and runs end-to-end on a fresh LocalWP site.
  - All Phase 00–10 documentation accurately reflects the shipped MVP.

---

## 3. Phase Exit Gate Definition

A phase is **NOT complete** merely because code compiles. Every phase exit requires:
1. All phase deliverables implemented within scope.
2. All unit, integration, lint, and static analysis checks executed and passing.
3. LocalWP manual verification checklist executed for any WordPress runtime/UI behavior.
4. Documentation (`CHANGELOG.md`, `docs/DECISIONS.md`, task completion report) updated honestly.
5. Explicit user approval before starting the next phase.
