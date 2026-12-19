# Technical Architecture

This document defines the system architecture, technology evaluations, module boundaries, versioned document schema, REST contract, and frontend rendering pipeline for WP Page Builder.

---

## 1. High-Level System Overview

WP Page Builder is split into **two completely decoupled runtime worlds** connected by a single versioned JSON document contract stored in WordPress:

1. **Admin Editor Application (React + TypeScript):** Runs exclusively inside authenticated WordPress Admin (`wp-admin/admin.php?action=wppb_edit&post={id}`). Handles visual composition, drag-and-drop, responsive previewing, and style editing.
2. **Server-Side WordPress Core & Public Renderer (PHP 8.1+):** Validates and stores the JSON document via the WordPress REST API, compiles strictly allowlisted scoped CSS, and renders clean server-side HTML on public page requests without loading React or editor JavaScript.

```mermaid
flowchart LR
    subgraph Admin["WordPress Admin (Authenticated)"]
        WPAdmin["WP Admin Pages List / Post Editor"]
        EditorShell["React + TypeScript Visual Editor"]
        Canvas["Same-Origin Iframe Canvas (React Portal)"]
        EditorShell --> Canvas
        WPAdmin -- "action=wppb_edit&post=ID" --> EditorShell
    end

    subgraph Server["WordPress PHP Plugin (Namespace WPPB)"]
        REST["REST Controller (wppb/v1)"]
        Validator["Document Validator & Sanitizer"]
        StyleCompiler["CSS Compiler (Scoped Allowlist)"]
        WidgetReg["PHP Widget Registry"]
        Renderer["Server-Side HTML Renderer"]
        Meta[("WordPress Post Meta (_wppb_document, _wppb_enabled, _wppb_schema_version, _wppb_compiled_css)")]
    end

    subgraph Public["Public Website (Zero Editor JS / Zero React)"]
        Visitor["Site Visitor Browser"]
        Theme["Active WordPress Theme (the_content + wp_enqueue_scripts)"]
    end

    EditorShell <-- "GET / PUT JSON + X-WP-Nonce" --> REST
    REST --> Validator
    Validator --> StyleCompiler
    Validator --> Meta
    StyleCompiler --> Meta
    WidgetReg --> REST
    WidgetReg --> Renderer
    Meta --> Renderer
    Renderer --> Theme
    Theme --> Visitor
```

---

## 2. Technology Evaluations & Trade-Offs

Every core technology choice was evaluated against four criteria: **WordPress compatibility**, **LocalWP simplicity**, **long-term maintainability**, and **zero unnecessary frontend bloat**.

### 2.1 Standalone Editor vs. Gutenberg Block Editor Integration
- **Options Evaluated:**
  1. **Standalone React + TypeScript editor launched from `wp-admin` (Selected).**
  2. Extending Gutenberg (`@wordpress/block-editor`) with custom blocks and inspector panels.
- **Why Standalone:**
  - Gutenberg's block serialization (`<!-- wp:... -->` HTML comment grammar), theme.json coupling, and block-appender UX restrict fine-grained flexbox container manipulation, responsive per-breakpoint inspection, and custom drag-and-drop ergonomics.
  - A standalone editor guarantees full ownership of the UX, state tree, undo/redo engine, and document schema without breaking across Gutenberg releases.
  - Posts not enabled for WP Page Builder remain 100% native to Gutenberg or Classic Editor.
- **Trade-Offs:**
  - We must build and maintain our own editor shell, toolbar, canvas selection, and media-library integration (which is explicitly part of our product identity and roadmap).
  - Because `admin_action_wppb_edit` bypasses `admin-header.php` and `admin-footer.php`, the standalone editor shell template must explicitly call `wp_enqueue_media()` and run the required WordPress asset print hooks (`wp_print_styles()`, `print_head_scripts()`, `wp_print_footer_scripts()`, and `do_action( 'admin_print_footer_scripts' )` / `wp_print_media_templates()`) so the WordPress Media Library modal (`wp.media`) renders reliably.

### 2.2 PHP Version & WordPress Core APIs
- **Target:** **PHP 8.1+** and **WordPress 6.6+** *(updated from 6.5+ in `P01-T02` to align with Core `react-jsx-runtime` emitted by `@wordpress/scripts` v30)*.
- **Advantages:** Typed class properties, `readonly` DTOs, backed enums (e.g., breakpoints, node types), `match` expressions, strict return types, and modern WordPress REST/script APIs. Supported out of the box by LocalWP.
- **Disadvantages:** Sites running legacy PHP 7.4 or very old WordPress versions cannot install the plugin. This is an acceptable commercial trade-off given PHP 7.4/8.0 EOL status.
- **Autoloading:** PSR-4 autoloading under `WPPB\` mapped to `includes/` via Composer (`composer dump-autoload --classmap-authoritative` for release builds), with zero heavy runtime PHP framework dependencies.

### 2.3 Frontend Editor Stack: React + TypeScript
- **Advantages:** WordPress Core already bundles `react` and `react-dom` (exposing them via `@wordpress/scripts` externals), TypeScript enforces strict contract safety on the document tree and widget schemas, and React's declarative rendering matches nested component trees cleanly.
- **Disadvantages:** Requires a build step during development (`npm start` / `npm run build`).
- **Rule:** React and TypeScript are **strictly confined to the admin editor**. They are never enqueued on public frontend pages.

### 2.4 Build Tooling: `@wordpress/scripts` vs. Vite
- **Options Evaluated:**
  1. **`@wordpress/scripts` (Selected for MVP).**
  2. Vite + custom PHP manifest/HMR bridge.
- **Why `@wordpress/scripts`:**
  - Official WordPress build toolchain; automatically emits `build/editor.asset.php` containing exact script dependencies (`react`, `react-dom`, `wp-api-fetch`, `wp-i18n`) and content hashes for cache busting.
  - Zero custom HMR proxy configuration needed inside LocalWP (HTTPS/custom `.local` domains often cause WebSocket/CORS friction with Vite dev servers).
  - Ships integrated TypeScript, Sass/CSS, ESLint, and Prettier presets aligned with WordPress standards.
- **Trade-Offs & Migration Path:**
  - Webpack rebuilds are slower than Vite HMR (typically 0.5–2s incremental vs. <100ms). Because all editor source lives cleanly under `src/` with standard TypeScript imports, migrating to Vite post-MVP remains straightforward if bundle size/rebuild latency becomes a bottleneck.

### 2.5 Editor Canvas Isolation: Same-Origin Iframe via React Portal
- **Options Evaluated:**
  1. **Same-origin `<iframe>` mounted via `ReactDOM.createPortal` (Selected).**
  2. Plain `<div>` container resized with CSS width inside the editor document.
- **Why Same-Origin Iframe:**
  - Editor UI styles (toolbar, inspector, dark/light panels) cannot bleed into the page canvas, and page styles cannot break the editor UI.
  - True CSS `@media` queries and viewport units (`vw`, `vh`) behave accurately when switching between Desktop (`1280px`), Tablet (`768px`), and Mobile (`375px`) widths.
  - Mounting the React canvas subtree via `createPortal` into the iframe's document body preserves direct access to the Zustand store without `postMessage` serialization overhead.
- **Desktop Viewport Scaling & Iframe Stylesheets:**
  - On standard `1280px`–`1440px` laptops, fixed side panels leave less than `1025px` for the central stage. To ensure Desktop mode never accidentally triggers Tablet (`<= 1024px`) or Mobile (`<= 767px`) media queries, the Desktop iframe renders at a deterministic virtual width (`1280px`) and automatically scales down via CSS `transform: scale(...)` to fit narrower stages (while side panels are also collapsible).
  - Inside the iframe, load `assets/css/frontend-base.css`, a clean neutral canvas default stylesheet (`canvas-defaults.css`), and—when the active theme is a block theme—`wp_get_global_stylesheet()` for closer typographic parity. Exact third-party classic theme styling is verified in Preview and on the public frontend.
- **Trade-Offs:**
  - Drag-and-drop across the parent window (left widget panel) into a scaled iframe canvas requires pointer coordinate translation accounting for both iframe offset and scale factor. This is validated at the start of **Phase 02** (`ADR-005`) before finalizing the canvas implementation.

### 2.6 Drag-and-Drop Library
- **Options Evaluated:**
  1. **`@dnd-kit/core` (MIT — Primary Candidate, Verify in Phase 02 Spike).**
  2. **`@atlaskit/pragmatic-drag-and-drop` (Apache-2.0 — Secondary Alternative).**
  3. Native HTML5 Drag & Drop written from scratch.
- **Detailed Comparison:**
  - **`@dnd-kit/core` (MIT):** Mature React ergonomics, accessible keyboard drag-and-drop, pointer/touch sensors, zero DOM mutation conflicts with React, and spotless compatibility with `GPL-2.0-or-later`. **Caveat:** Pointer-based coordinate detection across a scaled `<iframe>` boundary requires coordinate translation.
  - **`@atlaskit/pragmatic-drag-and-drop` (Apache-2.0):** Lightweight (~5KB), framework-agnostic, built on native browser Drag-and-Drop events which naturally cross same-origin `<iframe>` boundaries, with strong nested drop-target ergonomics. **Licensing Caveat:** Apache-2.0 is compatible with GPLv3 (triggering GPLv3 terms for a `GPL-2.0-or-later` combined work), whereas MIT remains compatible with both GPLv2 and GPLv3.
  - **Custom HTML5 DnD:** Avoids third-party dependencies but adds significant cross-browser, touch, and keyboard accessibility maintenance burden.
- **Decision Gate (`ADR-005`):** Start **Phase 02** with a short technical spike validating **`@dnd-kit/core` (MIT)** with the same-origin scaled iframe canvas before committing to `IframeViewport`. If an iframe is ever replaced by a non-iframe container, note that CSS `@media` queries will not respond to container width—requiring CSS Container Queries (`@container`) or device-scoped editor styles.

### 2.7 Editor State Management & Rich Text Editing
- **State Management — Zustand (MIT, ~1KB) + pure immutable document helper functions (Selected):**
  - Evaluated against React Context + `useReducer` and `@wordpress/data`.
  - Fine-grained selectors (`useEditorStore(s => s.document.elements[id])`) prevent the entire canvas from re-rendering when editing a single element's text or padding.
  - Pure immutable document mutation functions in `src/document/operations.ts` are framework-independent, trivially unit-testable with Jest (`wp-scripts test-unit-js`), and make Phase 09 undo/redo snapshots clean and predictable.
- **Rich Text Widget Editor — TipTap (`@tiptap/react` + minimal extensions, MIT) (Selected — `ADR-011`):**
  - Evaluated against raw `contentEditable` (fragile cursor/paste/undo behavior) and legacy WordPress TinyMCE (heavy jQuery/global dependency).
  - TipTap (ProseMirror-based, MIT) enforces a strict document schema mirroring our PHP `wp_kses` allowlist (`p`, `br`, `strong`, `em`, `u`, `ul`, `ol`, `li`, `a`), strips pasted junk markup cleanly, and integrates cleanly into React inspector/inline controls.

### 2.8 Data Persistence: WordPress Post Meta vs. Custom Tables
- **Selected:** **WordPress Post Meta** (`_wppb_document`, `_wppb_enabled`, `_wppb_schema_version`, `_wppb_compiled_css`).
- **Why Post Meta for MVP:**
  - Zero custom SQL table creation or `dbDelta()` migration risks.
  - Automatic inclusion in standard WordPress database backups, WXR exports, and post deletion cleanup (`wp_delete_post` removes associated post meta automatically).
  - Supports future WordPress revision hooks natively.
- **Known WordPress Caveat (Critical):**
  - WordPress's `update_post_meta()` internally runs `wp_unslash()`. Storing raw JSON strings directly strips backslashes and corrupts escaped quotes/newlines/Unicode sequences.
  - **Mandatory Rule:** Always encode with `wp_json_encode( $document )` and wrap with `wp_slash()` immediately before calling `update_post_meta()`.
- **Scaling Consideration:** Post meta handles documents up to hundreds of kilobytes cleanly. If post-MVP analytics show large multi-megabyte documents or cross-post querying needs (e.g., global reusable templates), custom tables can be introduced behind the existing `DocumentRepository` PHP interface without altering the editor or REST API.

### 2.9 Frontend Rendering, Enqueue Timing & Scoped CSS Strategy
- **Selected:** **Server-Side PHP Renderer** (`the_content` filter) paired with a **Server-Side Scoped CSS Compiler** cached in `_wppb_compiled_css` (written with `wp_slash()`) and attached on frontend page loads via `wp_add_inline_style()` against a minimal registered base stylesheet (`assets/css/frontend-base.css`, handle `wppb-frontend-base`).
- **WordPress Hook Timing & Safety Guards (Critical):**
  - **`wp_enqueue_scripts` (runs in `<head>`):** Check `is_singular()` and `get_queried_object_id()`. Only enqueue `wppb-frontend-base` and inline `_wppb_compiled_css` when `_wppb_enabled === '1'` for the queried post. If `_wppb_compiled_css` is missing or its compiler version hash is stale, compile on demand and update the cache.
  - **`the_content` (late priority `20`):** Hook `ContentFilter` at priority `20` (after WordPress's `wpautop` and `wptexturize` at priority `10`) so WordPress does not inject stray `<p>`/`<br>` tags into rendered widget HTML.
  - **Singular Main-Loop Guard:** Only replace `the_content` when `is_singular() && is_main_query() && in_the_loop() && get_the_ID() === get_queried_object_id()`. Excerpts, RSS feeds, archive loops, and secondary `WP_Query` calls are left untouched so unstyled builder markup is never emitted without its `<head>` CSS.
- **Why Inline Scoped CSS Over Static Files for MVP:**
  - Zero runtime CSS-in-JS in the browser.
  - Strict scoping under `.wppb-doc-{post_id} .wppb-el-{element_id}` prevents theme leakage in both directions.
  - No filesystem write permission issues on restricted hosts or LocalWP setups (static CSS files in `wp-content/uploads/` remain a post-MVP optimization).

---

## 3. Versioned JSON Document Schema (`v1.0.0`)

Every page built with WP Page Builder is stored as a **normalized element map** with explicit `rootIds` and ordered `children` arrays.

### 3.1 Why Normalized Map Over Deeply Nested JSON?
- **O(1) lookups:** Updating an element's style or content never requires recursively traversing the entire document tree.
- **Simple reparenting:** Moving a widget from Container A to Container B updates only two `children` arrays and one `parentId`.
- **Clean validation:** Server-side PHP can verify referential integrity, detect orphan nodes, detect cycles, and enforce max nesting depth (10 levels) deterministically.

### 3.2 Schema Specification (`schemaVersion: "1.0.0"`)

```json
{
  "schemaVersion": "1.0.0",
  "documentId": 42,
  "settings": {
    "pageLayout": "default"
  },
  "rootIds": [
    "el_9f8e7d6c"
  ],
  "elements": {
    "el_9f8e7d6c": {
      "id": "el_9f8e7d6c",
      "type": "container",
      "parentId": null,
      "children": [
        "el_1a2b3c4d",
        "el_5e6f7a8b"
      ],
      "content": {
        "htmlTag": "section"
      },
      "styles": {
        "desktop": {
          "display": "flex",
          "flexDirection": "column",
          "alignItems": "flex-start",
          "gap": { "value": 24, "unit": "px" },
          "maxWidth": { "value": 1200, "unit": "px" },
          "padding": {
            "top": { "value": 48, "unit": "px" },
            "right": { "value": 24, "unit": "px" },
            "bottom": { "value": 48, "unit": "px" },
            "left": { "value": 24, "unit": "px" }
          },
          "backgroundColor": "#f8fafc"
        },
        "tablet": {
          "padding": {
            "top": { "value": 36, "unit": "px" },
            "right": { "value": 20, "unit": "px" },
            "bottom": { "value": 36, "unit": "px" },
            "left": { "value": 20, "unit": "px" }
          }
        },
        "mobile": {
          "gap": { "value": 16, "unit": "px" }
        }
      },
      "meta": {
        "label": "Hero Section"
      }
    },
    "el_1a2b3c4d": {
      "id": "el_1a2b3c4d",
      "type": "heading",
      "parentId": "el_9f8e7d6c",
      "children": [],
      "content": {
        "text": "Build Pages Visually",
        "tag": "h1",
        "link": {
          "url": "",
          "newTab": false,
          "nofollow": false
        }
      },
      "styles": {
        "desktop": {
          "fontSize": { "value": 42, "unit": "px" },
          "fontWeight": "700",
          "lineHeight": { "value": 1.2, "unit": "unitless" },
          "color": "#0f172a"
        },
        "tablet": {},
        "mobile": {
          "fontSize": { "value": 30, "unit": "px" }
        }
      },
      "meta": {
        "label": "Main Heading"
      }
    },
    "el_5e6f7a8b": {
      "id": "el_5e6f7a8b",
      "type": "button",
      "parentId": "el_9f8e7d6c",
      "children": [],
      "content": {
        "label": "Get Started",
        "link": {
          "url": "https://example.com/start",
          "newTab": false,
          "nofollow": false
        },
        "icon": {
          "name": "arrow-right",
          "position": "end"
        }
      },
      "styles": {
        "desktop": {
          "backgroundColor": "#2563eb",
          "color": "#ffffff",
          "hoverBackgroundColor": "#1d4ed8",
          "hoverColor": "#ffffff",
          "borderRadius": {
            "topLeft": { "value": 6, "unit": "px" },
            "topRight": { "value": 6, "unit": "px" },
            "bottomRight": { "value": 6, "unit": "px" },
            "bottomLeft": { "value": 6, "unit": "px" }
          },
          "padding": {
            "top": { "value": 12, "unit": "px" },
            "right": { "value": 24, "unit": "px" },
            "bottom": { "value": 12, "unit": "px" },
            "left": { "value": 24, "unit": "px" }
          }
        },
        "tablet": {},
        "mobile": {}
      },
      "meta": {
        "label": "Primary CTA"
      }
    }
  }
}
```

### 3.3 Schema Design Rules
- **Element IDs:** Strictly match `/^el_[a-z0-9]{8,16}$/` so they map deterministically to CSS class `.wppb-el-{element_id}` (e.g., `.wppb-el-el_1a2b3c4d`) with zero escaping ambiguity.
- **Structured Measurements:** Numeric dimensions use `{ value: number, unit: "px" | "rem" | "em" | "%" | "vw" | "vh" | "unitless" }` instead of arbitrary raw CSS strings—making server-side validation trivial and eliminating CSS injection.
- **Schema Migrations:** A `SchemaMigrator` service checks `schemaVersion` on load; if an older schema is loaded in future versions, pure migration functions upgrade it sequentially (`1.0.0 -> 1.1.0 -> ...`) before validation or rendering.

---

## 4. Module Boundaries & Planned Directory Layout

Responsibilities are separated cleanly between PHP (`includes/`) and TypeScript (`src/`):

```text
wordpress-page-builder/
├── wp-page-builder.php              # Plugin header & minimal bootstrap (Phase 01)
├── uninstall.php                    # Safe uninstall routine (Phase 01 / 10)
├── includes/                        # PHP backend (PSR-4 namespace: WPPB\)
│   ├── Plugin.php                   # Composition root & hook registration
│   ├── Admin/                       # Admin row actions, post editor button, editor shell endpoint
│   ├── REST/                        # REST API controllers (DocumentsController, WidgetsController)
│   ├── Document/                    # DocumentRepository, SchemaValidator, SchemaMigrator, Sanitizer
│   ├── Widgets/                     # WidgetInterface, WidgetRegistry, IconRegistry, Core/ (9 widgets + container)
│   ├── Styles/                      # StyleSchema, CssSanitizer, CssCompiler (responsive scoped CSS)
│   └── Renderer/                    # DocumentRenderer, ContentFilter, FrontendAssets
├── assets/
│   └── css/
│       └── frontend-base.css        # Minimal scoped structural CSS for .wppb-document
├── src/                             # TypeScript + React admin editor (compiled to build/)
│   ├── index.tsx                    # Editor mount entry point
│   ├── api/                         # Typed REST client wrapping wp-api-fetch
│   ├── store/                       # Zustand store (document, selection, UI, history)
│   ├── document/                    # Pure tree operations (insert, move, duplicate, delete, normalize)
│   ├── registry/                    # Client WidgetRegistry & default widget definitions
│   ├── widgets/                     # Editor preview renderers for Container + 9 widgets
│   ├── editor/                      # EditorShell, TopToolbar, LeftPanel (WidgetLibrary), RightPanel (Inspector)
│   ├── canvas/                      # IframeViewport, CanvasRenderer, SelectionOverlay, DropIndicator
│   ├── controls/                    # Reusable inspector controls (Spacing, Typography, Color, Media, ResponsiveToggle)
│   ├── styling/                     # Live editor CSS compiler mirroring PHP CssCompiler rules
│   └── utils/                       # ID generator, responsive inheritance resolver, keyboard shortcuts
├── build/                           # Generated by @wordpress/scripts (gitignored)
└── tests/
    ├── php/                         # PHPUnit unit & WordPress integration tests
    └── js/                          # Jest (wp-scripts test-unit-js) & RTL tests (+ Playwright E2E in Phase 10)
```

---

## 5. Widget Registration & Extensibility Contract

Adding a new widget must **never** require modifying the editor shell, canvas engine, or core renderer.

### 5.1 Dual-Side Registration Flow
1. **PHP Registration (Source of Truth for Validation & Public Rendering):**
   - Core widgets and third-party plugins register implementations of `WPPB\Widgets\WidgetInterface` during the `wppb_register_widgets` action hook.
   - Each PHP widget declares:
     - `get_type(): string` (unique slug, e.g., `'heading'`)
     - `get_label(): string` and `get_category(): string` (`'layout' | 'basic' | 'media'`)
     - `get_icon(): string` (icon identifier from curated registry)
     - `supports_children(): bool` (`true` only for `container` in MVP)
     - `get_content_schema(): array` (declarative field definitions, defaults, allowed values, and sanitizer rules)
     - `get_style_supports(): array` (which style groups apply: `typography`, `colors`, `background`, `spacing`, `border`, `layout`, `sizing`)
     - `render( array $element, string $children_html, RenderContext $context ): string` (returns escaped semantic HTML)
2. **Editor Registration (Live Preview & Inspector):**
   - On editor boot, PHP exposes all registered widget schemas via the localized bootstrap payload (and `GET /wp-json/wppb/v1/widgets`).
   - The Inspector dynamically generates **Content** and **Style** controls from each widget's declarative schema—so simple widgets require **zero custom inspector UI code**.
   - Each widget registers a lightweight React preview component in `src/registry/` (or falls back to a generic schema-driven preview/server preview for third-party PHP-only widgets in future versions).

---

## 6. Editor ↔ WordPress Save & Render Lifecycle

```mermaid
sequenceDiagram
    actor User
    participant Editor as React Editor (wp-admin)
    participant REST as WPPB REST API (wppb/v1)
    participant Val as Validator & Sanitizer
    participant CSS as PHP CSS Compiler
    participant DB as WordPress Post Meta
    participant Front as Public Frontend (the_content)

    Note over Editor,REST: 1. Open Editor
    Editor->>REST: GET /wppb/v1/documents/{postId} (X-WP-Nonce)
    REST->>DB: Read _wppb_document & _wppb_enabled
    DB-->>REST: Stored JSON (or empty starter doc)
    REST-->>Editor: 200 OK (Document JSON + Widget Schemas)

    Note over User,Editor: 2. Visual Editing
    User->>Editor: Drag widgets, edit styles, toggle Desktop/Tablet/Mobile
    Editor->>Editor: Update Zustand state + live scoped CSS in iframe

    Note over Editor,DB: 3. Save Document
    User->>Editor: Click Save (or Ctrl/Cmd+S)
    Editor->>REST: PUT /wppb/v1/documents/{postId} (Document JSON + X-WP-Nonce)
    REST->>REST: Verify nonce + current_user_can('edit_post', postId)
    REST->>Val: Validate schemaVersion, tree integrity, widget schemas, styles
    alt Validation Fails
        Val-->>REST: WP_Error (400 with field errors)
        REST-->>Editor: 400 Bad Request
    else Validation Succeeds
        Val->>CSS: Compile scoped CSS (.wppb-doc-{id})
        Val->>DB: update_post_meta(_wppb_document, wp_slash(json))
        CSS->>DB: update_post_meta(_wppb_compiled_css, css)
        Val->>DB: update_post_meta(_wppb_enabled, '1')
        REST-->>Editor: 200 OK (Saved timestamp + normalized doc)
    end

    Note over Front,DB: 4. Public Page Request
    Front->>DB: Check _wppb_enabled === '1'
    Front->>DB: Load _wppb_document & _wppb_compiled_css
    Front->>Front: Re-validate & render escaped HTML via WidgetRegistry
    Front-->>User: Scoped HTML + Inline Scoped CSS (0 Editor JS)
```

---

## 7. REST API Endpoints (`wppb/v1`)

| Method | Endpoint | Capability Check | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/wp-json/wppb/v1/documents/{post_id}` | `current_user_can( 'edit_post', $post_id )` | Retrieve document JSON, post title, `post_status`, `can_publish` flag, preview/permalink URL, and builder-enabled state. |
| `PUT` | `/wp-json/wppb/v1/documents/{post_id}` | `current_user_can( 'edit_post', $post_id )` (+ publish capability check if transitioning to `publish`) | Validate, sanitize, compile CSS, persist `_wppb_document` / `_wppb_compiled_css`, and optionally update `post_status` (`draft` → `publish`). |
| `DELETE` | `/wp-json/wppb/v1/documents/{post_id}/builder-mode` | `current_user_can( 'edit_post', $post_id )` | Disable builder rendering (`_wppb_enabled = ''`) to return post rendering to the standard WordPress editor without deleting stored JSON backup. |
| `GET` | `/wp-json/wppb/v1/widgets` | `current_user_can( 'edit_posts' )` | Return registered widget schemas, categories, and curated icon list. |

All mutating and non-public read requests use WordPress cookie authentication + `X-WP-Nonce` (`wp_rest` nonce) via `@wordpress/api-fetch`.

> **MVP Draft & Preview Semantics (`ADR-010`):** Saving a draft updates `_wppb_document` on the draft post and Preview opens `get_preview_post_link( $post_id )`. Updating an already-published post saves directly to the live post's `_wppb_document` (Preview opens `get_permalink( $post_id )`). Staged draft revisions for already-published pages are deferred to post-MVP.

---

## 8. Responsive CSS Compilation Rules

- **Breakpoints (Desktop-First):**
  - Base (Desktop): no media query wrapper.
  - Tablet: `@media (max-width: 1024px) { ... }`
  - Mobile: `@media (max-width: 767px) { ... }`
  - Per-device visibility (`hideOnDesktop`, `hideOnTablet`, `hideOnMobile`) compiles cleanly into exact-range media queries (`min-width: 1025px`, `min-width: 768px and max-width: 1024px`, `max-width: 767px`) emitting `display: none !important;` on the public frontend (in the editor, hidden elements render dimmed with a badge so they remain selectable).
- **Two-Slot Selector Scoping Contract (`wrapper` vs. `inner` Target):**
  - Every rule is strictly scoped under `.wppb-doc-{post_id} .wppb-el-{element_id}` (e.g., `.wppb-doc-42 .wppb-el-el_1a2b3c4d`).
  - **Wrapper Target (`.wppb-doc-{post_id} .wppb-el-{element_id}`):** Structural placement & flow styles (`margin`, `width`, `max-width`, `min-height`, `align-self`, `text-align` alignment wrapper, plus container flexbox, padding, background, and border on `container`).
  - **Inner Target (`.wppb-doc-{post_id} .wppb-el-{element_id} {innerSelector}`):** Widget-specific visual styles mapped deterministically per widget type so theme styles (e.g., Block Theme `h1` rules) and wrapper box models do not conflict:
    - `heading`: typography & text color target `.wppb-heading` (`h1`–`h6`).
    - `text`: typography & color target `.wppb-text`.
    - `button`: background, color, typography, padding, border, border-radius target `.wppb-button`; hover colors target `.wppb-button:hover`.
    - `image`: border, border-radius, and object-fit target `.wppb-image-img`.
    - `divider`: border-top, width, and color target `.wppb-divider-line`.
    - `spacer`: height targets `.wppb-spacer`.
    - `icon` / `icon-box`: icon size & color target `.wppb-icon-svg`; Icon Box heading/text typography target `.wppb-icon-box-heading` / `.wppb-icon-box-text`.
  - Base structural resets live in `assets/css/frontend-base.css` and are strictly scoped to `.wppb-document` (e.g., `.wppb-document, .wppb-document *, .wppb-document *::before, .wppb-document *::after { box-sizing: border-box; }`).
- **Editor vs. Frontend Parity:**
  - The TypeScript style compiler (`src/styling/`) and PHP `CssCompiler` (`includes/Styles/CssCompiler.php`) must share identical breakpoint thresholds, `styleTargetMap` inner selectors, and CSS property mappings. Parity is enforced via shared JSON-to-CSS fixture tests in `tests/fixtures/`.

---

## 9. Architectural Constraints & Non-Goals

- **No WordPress core modifications** and **no LocalWP hacks**.
- **No frontend React hydration** in MVP.
- **No `eval`, `exec`, `unserialize`, or raw `<style>`/`<script>` pass-through** from document JSON.
- **Keep abstractions lean:** Do not introduce dependency injection containers, GraphQL layers, or microservice-style event buses. Simple constructor injection and focused classes suffice.
