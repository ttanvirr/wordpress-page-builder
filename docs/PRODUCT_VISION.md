# Product Vision

> **Working Name:** WP Page Builder *(provisional; final commercial brand name pending trademark clearance — see `docs/DECISIONS.md#adr-001`)*

---

## 1. Mission Statement

Build an original, commercially viable, and independently engineered visual page builder for WordPress that combines **intuitive visual composition** in the admin editor with **clean, lightweight, server-rendered output** on the public web.

Users should be able to compose responsive, structured WordPress pages visually—without writing HTML or CSS—while site owners and developers retain predictable markup, theme compatibility, strong security guarantees, and a clean extension API.

---

## 2. The Problem We Are Solving

WordPress site creators frequently face an uncomfortable trade-off:

1. **Native Block Editor friction for complex visual layouts:** Fine-grained flexbox layout control, responsive per-breakpoint styling, and unified visual inspection across desktop/tablet/mobile can feel fragmented or inconsistent across themes.
2. **Legacy visual page builder bloat:** Many existing visual builders generate deeply nested wrapper markup, load heavy runtime JavaScript libraries on every public page view, leak global CSS that conflicts with active themes, or lock content into opaque shortcodes and brittle internal data structures.
3. **Extensibility vs. stability tension:** Adding custom widgets or upgrading builder versions often breaks existing layouts when schemas are unversioned or tightly coupled to editor UI internals.

WP Page Builder addresses this gap by separating concerns cleanly: a modern, focused visual editor in WordPress Admin paired with a fast, deterministic, zero-JS PHP rendering engine for public visitors.

---

## 3. Target Users

| Persona | Primary Needs | How WP Page Builder Serves Them |
| :--- | :--- | :--- |
| **Small Business Owners & Content Editors** | Create and update landing pages, service pages, and announcements visually without breaking site layout. | Clear drag-and-drop canvas, intuitive contextual settings, instant responsive previews, safe editing without touching code. |
| **Freelancers & Web Designers** | Build polished, responsive layouts rapidly across client sites using standard WordPress themes. | Nestable flexbox containers, consistent spacing/typography controls, clean theme coexistence, predictable responsive inheritance. |
| **WordPress Developers & Agencies** | Extend the builder with custom widgets, maintain performance/Core Web Vitals, and avoid vendor lock-in nightmares. | Declarative widget registration API (PHP + TypeScript), versioned JSON document schema, scoped CSS, zero unnecessary frontend JS, standard WordPress APIs. |

---

## 4. Product Pillars & Differentiators

### 4.1 Original Identity — Not a Clone
WP Page Builder is designed from first principles to solve visual page-building problems through its own UX, visual language, component model, and codebase. We do **not** replicate Elementor's or any other vendor's UI layout, terminology, widget DOM structure, internal JSON format, or proprietary assets.

### 4.2 Fast, Clean Public Frontend
- Public pages are rendered server-side in PHP directly from validated document JSON.
- No React, no editor state manager, and no unnecessary JavaScript are loaded on public pages.
- Markup stays minimal and semantic (`<h1>`–`<h6>`, `<p>`, `<figure>`, `<a>`, `<div>` containers only where structurally needed).

### 4.3 Theme Isolation & Predictable Styling
- All builder styles are strictly scoped to `.wppb-document` and element IDs.
- Builder CSS never overrides theme headers, navigation menus, sidebars, footers, or third-party plugin widgets.
- Standard WordPress themes (both modern block themes and classic themes) work without custom theme hacks.

### 4.4 Versioned, Portable Document Architecture
- Every page is stored as a structured, versioned JSON document (`schemaVersion`), enabling deterministic forward migrations as the product evolves.
- Strict separation between **content** (text, media references, URLs), **structure** (container hierarchy), and **presentation** (responsive style rules).

### 4.5 Clean Extensibility Model
- Core widgets and third-party widgets use the exact same registration interface.
- Registering a new widget requires declaring its schema/controls and renderer—never editing the editor shell, canvas engine, or core inspector code.

### 4.6 Security as a Core Feature
- Saved document JSON is always validated and sanitized on save **and** treated as untrusted input at render time.
- No arbitrary PHP or JavaScript execution is ever allowed from page builder content.

---

## 5. Long-Term Product Horizon *(Post-MVP)*

While the MVP focuses strictly on single-page visual editing and rendering (see `docs/MVP_SCOPE.md`), the architecture is designed to grow incrementally toward a full commercial ecosystem:

- **Phase Next (Post-MVP v1.x):** Global design tokens (site-wide color & typography palettes), reusable sections/templates, CSS Grid containers, revision history integration with WordPress revisions, copy/paste styles, navigator/outline tree panel, and static CSS file caching.
- **Commercial / Pro Capabilities (v2.x+):** Theme Builder (custom headers, footers, single-post and archive templates), Dynamic Data bindings (post title, featured image, ACF/custom meta), Form Builder widget with submissions, Popup/Modal builder, Motion/scroll interactions (opt-in minimal vanilla JS), Role-based editing permissions, and Export/Import template kits.
- **Developer Ecosystem:** Public PHP & JS hook reference, third-party widget starter kit, WP-CLI commands for CSS regeneration and schema migration.

> **Important:** None of these long-term features are part of the MVP. They inform architectural cleanliness (e.g., versioned schema, widget registry, CSS compiler separation) without adding premature complexity during Phases 01–10.

---

## 6. Success Criteria for Milestone 1 (MVP)

Milestone 1 is successful when a WordPress user on a fresh LocalWP site running a standard WordPress theme can:

1. Install and activate the plugin from the WordPress dashboard without errors or PHP notices.
2. Create a new WordPress Page, open it in WP Page Builder, and build a multi-section responsive page using nested flexbox containers and all 9 initial widgets.
3. Customize typography, colors, backgrounds, spacing, borders, and alignment across Desktop, Tablet, and Mobile views.
4. Save the page, reload the editor, and see the exact saved document restored cleanly.
5. View the published page on the public website with faithful visual output, zero console errors, zero unnecessary frontend JS, and zero unintended styling side effects on the active theme.
