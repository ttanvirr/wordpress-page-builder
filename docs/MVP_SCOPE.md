# MVP Scope Definition

This document defines the **exact boundary** of Milestone 1 (MVP, Phases 01–10). Anything not listed under **In Scope** is excluded from the MVP unless explicitly added via an approved update to this document and `docs/DECISIONS.md`.

---

## 1. MVP Goal

Deliver a complete, installable, secure, and tested WordPress visual page builder plugin that runs cleanly on LocalWP with standard WordPress themes and demonstrates the full end-to-end workflow: **create → arrange → style → preview responsively → save → reload → render publicly**.

---

## 2. In Scope for MVP

### 2.1 WordPress Integration & Plugin Lifecycle
- Installable as a standard WordPress plugin in `wp-content/plugins/wp-page-builder/`.
- Clean activation, deactivation, and uninstall lifecycle hooks (no orphaned fatal errors; explicit uninstall policy documented in `docs/SECURITY_GUIDELINES.md`).
- Compatible with WordPress **Pages** (and configurable via filter for **Posts**; Pages enabled by default in MVP).
- Clear entry points in WordPress Admin:
  - "Edit with WP Page Builder" row action on the Pages list table.
  - "Edit with WP Page Builder" action button in the standard post editor.
  - Explicit "Back to WordPress Editor" action inside the builder toolbar.
- Coexists peacefully with Gutenberg / Classic Editor: pages not edited with WP Page Builder are untouched.

### 2.2 Dedicated Visual Editor Shell
- Full-viewport visual editing interface launched inside authenticated `wp-admin` (`admin.php?action=wppb_edit&post={id}`).
- **Top Toolbar:**
  - Document title & back-to-WordPress link.
  - Responsive device switcher (Desktop / Tablet / Mobile).
  - Undo / Redo actions (Phase 09).
  - Preview Page link (opens WordPress draft preview or published permalink in a new tab).
  - Save Draft / Publish / Update actions (respecting user publish capabilities) with dirty-state indicator and saving/error feedback.
- **Left Panel — Element & Widget Library:**
  - Searchable/categorized list of layout elements (`Container`) and registered widgets.
  - Drag-to-canvas or click-to-insert workflow.
- **Central Editing Canvas:**
  - Live visual representation of the page rendered inside an isolated viewport frame.
  - Visual selection outline, element label badge, hover highlight, and quick inline actions (move, duplicate, delete, select parent).
  - Empty-canvas onboarding state ("Add Container") and empty-container drop targets.
- **Right Panel — Contextual Inspector:**
  - Displays settings for the currently selected element (or Page Settings when nothing is selected).
  - Clean two-tab organization: **Content** (semantic data & widget behavior) and **Style** (layout, typography, colors, backgrounds, spacing, borders).

### 2.3 Layout Engine
- **Container** element as the foundational layout primitive.
- **Nested containers** (containers inside containers, with enforced max nesting depth of 10 levels to prevent DOM abuse and circular trees).
- **Flexbox controls** on Containers:
  - Direction (`row`, `column`)
  - Wrap (`nowrap`, `wrap`)
  - Justify Content (`flex-start`, `center`, `flex-end`, `space-between`, `space-around`, `space-evenly`)
  - Align Items (`stretch`, `flex-start`, `center`, `flex-end`)
  - Gap (row gap / column gap or unified gap with unit selector)
- **Sizing & Positioning:**
  - Width (`auto`, `%`, `px`, `vw`) and Max Width
  - Min Height (`auto`, `px`, `vh`)
  - Self-alignment inside flex parents (`align-self`)
- **Drag-and-Drop:**
  - Drag new widgets/containers from the left panel into root or nested containers.
  - Reorder elements within a container.
  - Reparent elements between containers.
  - Visual drop-indicator showing exact insertion point before dropping.

### 2.4 Initial Widget Set (9 Widgets + Container)
All widgets must register through the extensible Widget Registry so future widgets can be added without modifying editor core.

| # | Widget Key | Purpose | MVP Content Controls |
| :--- | :--- | :--- | :--- |
| — | `container` | Layout wrapper (flexbox) | HTML tag (`div`, `section`, `article`, `header`, `footer`, `main`), optional label |
| 1 | `heading` | Section/page headings | Text content, HTML tag (`h1`–`h6`), optional URL + open in new tab |
| 2 | `text` | Rich body copy | Formatted text content (strictly sanitized subset: paragraphs, bold, italic, underline, links, ordered/unordered lists) |
| 3 | `image` | Media display | WordPress Media Library picker (attachment ID + URL), alt text, optional caption, object-fit, optional link |
| 4 | `button` | Call-to-action link | Label text, URL, open in new tab, `nofollow`/`noopener` handling, optional curated icon + position |
| 5 | `divider` | Visual horizontal separator | Line style (`solid`, `dashed`, `dotted`), thickness, width, alignment, color |
| 6 | `spacer` | Vertical breathing room | Responsive height (`px`, `rem`, `vh`) |
| 7 | `video` | Embedded or hosted video | Source type (YouTube URL, Vimeo URL, or WordPress Media Library MP4/WebM), aspect ratio (`16:9`, `4:3`, `1:1`, `9:16`), controls/muted/loop flags |
| 8 | `icon` | Standalone vector icon | Curated icon picker (from safe built-in SVG registry), size, color, accessible label, optional link |
| 9 | `icon-box` | Feature highlight block | Curated icon, heading text + tag (`h2`–`h6`), description text, layout orientation (`top`, `left`, `right`), optional link |

### 2.5 Styling Engine
- **Typography:** Font family (system font stack + inherit from theme), font size (`px`, `rem`, `em`), font weight, line height, letter spacing, text transform, text alignment.
- **Colors:** Text color, background color, hover background/text color (for interactive widgets such as Button).
- **Backgrounds (Containers & eligible widgets):** Solid background color, background image (via WP Media Library), background size (`cover`, `contain`, `auto`), background position, background repeat.
- **Spacing:** Margin and padding with linked/unlinked top, right, bottom, left inputs (`px`, `rem`, `%`).
- **Borders:** Border style (`none`, `solid`, `dashed`, `dotted`), border width (4-side), border color, border radius (4-corner).
- **Alignment:** Text alignment and element/content alignment.

### 2.6 Responsive Editing
- Three breakpoints using **desktop-first inheritance** (Mobile inherits from Tablet; Tablet inherits from Desktop):
  - **Desktop:** Default (`> 1024px`; editor virtual canvas `1280px` auto-scaled to fit narrower viewports)
  - **Tablet:** `<= 1024px` (editor canvas preview `768px`)
  - **Mobile:** `<= 767px` (editor canvas preview `375px`)
- Visual indicator in the inspector showing which properties are overridden on the active device vs. inherited, with a one-click reset to inherited value.
- Supported responsive properties in MVP: layout flexbox direction/wrap/alignment/gap, width/max-width/min-height, typography size/line-height/alignment, margin, padding, spacer height, and per-device visibility (`hideOnDesktop`, `hideOnTablet`, `hideOnMobile`).

### 2.7 Editing Experience
- Element selection (click on canvas, select parent button).
- Duplicate element (deep-clones element and descendants with fresh unique IDs).
- Delete element (removes element and descendants cleanly).
- Undo / Redo history stack (at least 50 steps in session memory).
- Basic keyboard shortcuts:
  - `Ctrl/Cmd + S`: Save document
  - `Ctrl/Cmd + Z`: Undo
  - `Ctrl/Cmd + Shift + Z` / `Ctrl/Cmd + Y`: Redo
  - `Ctrl/Cmd + D`: Duplicate selected element
  - `Delete` / `Backspace`: Delete selected element (only when focus is NOT inside a text input/textarea/contenteditable)
  - `Escape`: Deselect current element

### 2.8 Persistence & Validation
- Save and load versioned JSON document via custom WordPress REST API (`wppb/v1`).
- Persist document in WordPress post meta (`_wppb_document`, `_wppb_enabled`, `_wppb_schema_version`, `_wppb_compiled_css`).
- Strict server-side schema validation, sanitization, capability checks (`edit_post`), and REST nonce verification.
- Graceful error handling in the editor (network failure, permission error, validation error, unsaved changes prompt before leaving page).

### 2.9 Frontend Rendering
- 100% server-side rendered HTML in PHP via `the_content` filter when `_wppb_enabled === '1'`.
- Deterministic server-side CSS compilation with strict property/value allowlisting, scoped strictly under `.wppb-doc-{post_id}`.
- Zero React, zero editor assets, and zero required frontend JavaScript on public pages.
- Safe handling of malformed or missing document data (fail safely with no PHP fatals or warnings).

---

## 3. Explicitly Out of Scope for MVP

To protect timeline, quality, and architectural clarity, the following features are **explicitly excluded** from Phases 01–10 and **must not** be built during MVP development:

- **Theme Builder:** Editing site headers, footers, 404 pages, archives, or single-post templates.
- **Custom CSS / Custom HTML / Custom JS widgets:** Free-form raw CSS, `<script>`, or arbitrary HTML injection fields.
- **Arbitrary SVG Upload:** Users cannot upload arbitrary raw `.svg` files into Icon widgets (only curated built-in SVG icon IDs are allowed in MVP to prevent stored XSS).
- **Dynamic Data / Query Loops:** ACF bindings, WooCommerce widgets, Post Grid/Loop builders, dynamic shortcodes inside fields.
- **Form Builder & Popups:** Contact forms, submission tables, modal/popup triggers.
- **Templates Library & Cloud Sync:** Pre-built template marketplaces, remote template downloads, or reusable global synced sections.
- **Global Design System Manager:** Site-wide custom color palettes, Google Fonts loader/GDPR font hosting manager, or custom font uploads.
- **Advanced Visual Effects:** CSS Grid layout editor, box shadows, gradients, CSS filters, sticky positioning, parallax, scroll animations, or entrance animations.
- **Navigator / Layer Tree Sidebar:** Dedicated collapsible tree panel (post-MVP enhancement; MVP relies on direct canvas selection + parent breadcrumb/button).
- **Multi-User Post-Locking & Real-Time Collaboration:** Concurrent editing locks, WordPress post-lock takeover modals, and live multi-user presence.
- **Staged Draft Revisions for Already-Published Pages:** Separate draft/autosave revision meta for published pages (updating a published page in MVP saves directly to `_wppb_document`; see `ADR-010`).
- **Copy/Paste Across Tabs or Right-Click Context Menus:** Nice-to-have editing ergonomics deferred past MVP.
- **WordPress Multisite Network Admin UI** and **WP-CLI Commands:** Deferred to post-MVP hardening unless trivial.
- **Frontend Page Caching / Static CSS File Writer:** MVP uses cached compiled CSS in post meta enqueued via `wp_add_inline_style`; static file generation in `wp-content/uploads/` is deferred to post-MVP optimization.

---

## 4. Scope Change Procedure

If a contributor or agent believes an out-of-scope feature is required to unblock an MVP phase:
1. Do **not** implement it silently.
2. Document why the existing MVP scope cannot satisfy the acceptance criteria.
3. Propose a targeted scope amendment for explicit user approval before writing code.
