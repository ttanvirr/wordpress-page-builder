# Phase 04 — Widget System

- **Phase Status:** In Progress (`P04-T01` active; Phase 01–03 LocalWP / PHP verification remains open/pending)
- **Depends On:** Phase 03 — Layout Engine (implementation complete; user approved proceeding)

---

## 1. Phase Objective

Build the extensible dual-side Widget Registry (PHP + TypeScript), the curated ISC-licensed SVG `IconRegistry` (`ADR-007`), schema-driven Inspector **Content** controls (including TipTap per `ADR-011`, `wp.media` picker, and icon picker), and all 9 initial MVP widgets plus `Container`.

---

## 2. Phase 04 Tasks

| Task ID | Title | Status | Spec |
| :--- | :--- | :--- | :--- |
| `P04-T01` | PHP `WidgetInterface`, `WidgetRegistry`, Curated `IconRegistry` & Core Widget Schemas | Complete *(Pending PHP/Composer Execution)* | [P04-T01-php-widget-registry.md](P04-T01-php-widget-registry.md) |
| `P04-T02` | TypeScript `widgetRegistry`, Content Tab Controls (TipTap, `wp.media`, Icon Picker) & 9 Canvas Widgets | Not Started | *(to be created next)* |

---

## 3. Phase 04 Exit Criteria

- [ ] All 9 widgets can be dragged onto the canvas, selected, and edited via the Content tab with live visual updates.
- [ ] Adding a mock 10th widget in a test requires only registering it via the registry API — zero changes to `EditorShell`, Canvas, or Inspector core.
- [ ] WordPress Media Library modal opens reliably for Image and Video widgets in LocalWP.
- [ ] Unit tests cover registry lookups, default value hydration, and each widget's content schema.
