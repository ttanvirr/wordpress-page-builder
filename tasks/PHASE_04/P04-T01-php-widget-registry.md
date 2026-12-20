# Task Specification: `P04-T01` — PHP `WidgetInterface`, `WidgetRegistry`, Curated `IconRegistry` & Core Widget Schemas

---

## Metadata

- **Task ID:** `P04-T01`
- **Phase:** `Phase 04 — Widget System`
- **Status:** `Complete (Pending PHP/Composer Verification)`
- **Depends On:** `Phase 03 (P03-T01 & P03-T02 complete)`
- **Owner / Assigned Agent:** `Antigravity`

---

## 1. Objective

Implement the server-side extensible widget architecture (`WidgetInterface`, `AbstractWidget`, `RenderContext`, `WidgetRegistry` firing `wppb_register_widgets`), the curated ISC-licensed Lucide `IconRegistry` (`ADR-007`), and `Container` + all 9 MVP core widget classes with declarative content schemas, `styleTargetMap` inner selectors, and hardened renderers — plus wire serialized schemas and icons into `Plugin` and `EditorPage` bootstrap config and write PHPUnit unit tests.

---

## 2. Background and Context

Phase 03 delivered the normalized layout engine and nestable `Container` canvas experience. To keep the editor and server renderer driven by one canonical source of truth (`docs/TECHNICAL_ARCHITECTURE.md` Section 5.1), `P04-T01` establishes the PHP registry, curated SVG icon set, and all 10 element schemas/renderers first. `P04-T02` will consume these schemas directly in TypeScript.

---

## 3. Relevant Documentation

- `AGENTS.md`
- `docs/MVP_SCOPE.md` (Section 2.4)
- `docs/TECHNICAL_ARCHITECTURE.md` (Sections 5, 8)
- `docs/DEVELOPMENT_ROADMAP.md` (Phase 04)
- `docs/CODING_STANDARDS.md` (Section 2)
- `docs/SECURITY_GUIDELINES.md` (Sections 2, 4)
- `docs/COPYRIGHT_AND_LICENSING.md` (`ADR-007` Lucide ISC attribution)
- `docs/DECISIONS.md` (`ADR-007`, `ADR-011`)

---

## 4. Files or Modules Involved

### Expected New Files
- `tasks/PHASE_04/README.md`
- `tasks/PHASE_04/P04-T01-php-widget-registry.md`
- `includes/Widgets/IconRegistry.php`
- `includes/Widgets/RenderContext.php`
- `includes/Widgets/WidgetInterface.php`
- `includes/Widgets/AbstractWidget.php`
- `includes/Widgets/WidgetRegistry.php`
- `includes/Widgets/Core/ContainerWidget.php`
- `includes/Widgets/Core/HeadingWidget.php`
- `includes/Widgets/Core/TextWidget.php`
- `includes/Widgets/Core/ImageWidget.php`
- `includes/Widgets/Core/ButtonWidget.php`
- `includes/Widgets/Core/DividerWidget.php`
- `includes/Widgets/Core/SpacerWidget.php`
- `includes/Widgets/Core/VideoWidget.php`
- `includes/Widgets/Core/IconWidget.php`
- `includes/Widgets/Core/IconBoxWidget.php`
- `tests/php/Unit/WidgetRegistryTest.php`

### Expected Modified Files
- `includes/Plugin.php` (own & expose `IconRegistry` and `WidgetRegistry`, registering core widgets + firing `wppb_register_widgets`)
- `includes/Admin/EditorPage.php` (pass optional `widgets` and `icons` arrays in `build_editor_config()` with empty-array defaults for backward compatibility)
- `tests/php/Unit/AdminIntegrationTest.php` (cover optional `widgets` & `icons` config keys)
- `docs/COPYRIGHT_AND_LICENSING.md` (record curated Lucide SVG paths sourced from installed `lucide-react` ISC)
- `CHANGELOG.md`, `tasks/PHASE_04/README.md`

---

## 5. Implementation Requirements

- [x] Implement `IconRegistry` (`ADR-007`) with 24 curated Lucide ISC SVG icons (`24×24` stroke geometry), `has()`, `get_ids()`, `get_all()`, and accessible `get_svg()` (never accepts arbitrary user SVG).
- [x] Implement `RenderContext`, `WidgetInterface`, `AbstractWidget` (default hydration from schema + safe URL/link/rel/tag/rich-text/video-embed helpers), and `WidgetRegistry` (`register()`, `has()`, `get()`, `all()`, `get_schemas()`, `register_core_widgets()` firing `wppb_register_widgets`).
- [x] Implement `ContainerWidget` and all 9 MVP core widgets (`heading`, `text`, `image`, `button`, `divider`, `spacer`, `video`, `icon`, `icon-box`) under `includes/Widgets/Core/` with:
  - Complete declarative `get_content_schema()` matching `docs/MVP_SCOPE.md` Section 2.4.
  - Exact `get_inner_style_selector()` matching `docs/TECHNICAL_ARCHITECTURE.md` Section 8.
  - Strictly escaped `render()` methods safe against untrusted/tampered JSON.
- [x] Wire `IconRegistry` and `WidgetRegistry` into `Plugin` and expose `widgets` + `icons` in `EditorPage::build_editor_config()`.
- [x] Write PHPUnit tests in `tests/php/Unit/WidgetRegistryTest.php` covering registry extensibility (mock 10th widget), schema serialization, default hydration, `IconRegistry` allowlist, XSS/URL escaping, and YouTube/Vimeo canonical embed URL validation.

---

## 6. Constraints

- Keep all PHP files PHP `8.1+` with `declare(strict_types=1);` and WordPress Coding Standards (PSR-4 allowed under `includes/` and `tests/php/`).
- No arbitrary SVG uploads, no unallowlisted HTML tags, no unallowlisted URL schemes, and no arbitrary video iframe domains.
- Stay strictly within `P04-T01` (do not modify `src/` editor UI — that is `P04-T02`).
- Zero new dependencies; LF line endings on every file.
- Report honestly whether `php`/`composer`/`phpunit`/`phpcs` could be run in this environment.

---

## 7. Acceptance Criteria

- [x] `WidgetRegistry` registers `container` + all 9 MVP widgets and fires `wppb_register_widgets`.
- [x] Registering a mock custom widget requires zero changes to core registry or editor code.
- [x] `IconRegistry` serves curated ISC SVG markup only and returns empty string for unknown IDs.
- [x] Video widget strictly constructs canonical `youtube-nocookie.com` / `player.vimeo.com` URLs or verified MP4/WebM media URLs.
- [x] All widget outputs escape attributes, URLs, and text strictly (and apply `rel="noopener noreferrer"` when `newTab` is true).
- [x] PHPUnit tests cover registry, icons, defaults, and security cases cleanly *(written; awaiting PHP 8.1+ / Composer execution)*.

---

## 8. Required Tests

### Automated Checks
- [ ] `composer test` *(run if PHP/Composer available; otherwise report Not Run)*
- [ ] `composer phpcs` *(run if PHP/Composer available; otherwise report Not Run)*
- [ ] `php -l` syntax check *(run if PHP available; otherwise report Not Run)*
- [ ] Existing JS/TS checks remain green if any TS file touched (none touched in `P04-T01`).

### Manual / LocalWP Checks
- *Deferred to `P04-T02` / combined LocalWP walkthrough.*

---

## 9. Documentation Updates

- [x] `docs/COPYRIGHT_AND_LICENSING.md`
- [x] `CHANGELOG.md`
- [x] `tasks/PHASE_04/README.md`

---

## 10. Completion Report

### Summary of Changes
- Created `IconRegistry` (`includes/Widgets/IconRegistry.php`) with 24 curated Lucide ISC SVG icons (`24×24` stroke geometry extracted from `lucide-react@1.94.0`).
- Created `RenderContext`, `WidgetInterface`, `AbstractWidget` (schema default hydration, strict URL/HTML/color/dimension/rich-text sanitizers, canonical YouTube/Vimeo embed URL parser), and `WidgetRegistry` (`wppb_register_widgets` hook, serialized schemas, `styleTargetMap`).
- Implemented `ContainerWidget` and all 9 MVP widgets (`heading`, `text`, `button`, `divider`, `spacer`, `icon`, `icon-box`, `image`, `video`) under `includes/Widgets/Core/`.
- Wired registries into `WPPB\Plugin` and exposed optional `widgets` + `icons` arrays in `EditorPage::build_editor_config()`.
- Added PHPUnit tests in `tests/php/Unit/WidgetRegistryTest.php` and extended `tests/php/Unit/AdminIntegrationTest.php`.

### Files Created / Modified
- Created: `tasks/PHASE_04/README.md`, `tasks/PHASE_04/P04-T01-php-widget-registry.md`, `includes/Widgets/IconRegistry.php`, `includes/Widgets/RenderContext.php`, `includes/Widgets/WidgetInterface.php`, `includes/Widgets/AbstractWidget.php`, `includes/Widgets/WidgetRegistry.php`, `includes/Widgets/Core/{Container,Heading,Text,Button,Divider,Spacer,Image,Video,Icon,IconBox}Widget.php`, `tests/php/Unit/WidgetRegistryTest.php`.
- Modified: `includes/Plugin.php`, `includes/Admin/EditorPage.php`, `tests/php/Unit/AdminIntegrationTest.php`, `docs/COPYRIGHT_AND_LICENSING.md`, `CHANGELOG.md`, `tasks/PHASE_04/README.md`.

### Tests & Verification Executed
| Check / Command | Status | Notes / Output Summary |
| :--- | :--- | :--- |
| LF line endings check | `Passed` | `0` CRLF files across all 23 created/modified files. |
| `php -l` syntax check | `Not Run` | `php` binary is not installed on `PATH` in this environment. |
| `composer test` | `Not Run` | `php` and `composer` are not installed on `PATH` in this environment. |
| `composer phpcs` | `Not Run` | `php` and `composer` are not installed on `PATH` in this environment. |

### Acceptance Criteria Verification
- [x] Code structure, security hardening, and PHPUnit tests authored per specification.
- [ ] Runtime verification (`php -l`, `composer test`, `composer phpcs`) pending execution in an environment with PHP 8.1+ and Composer (e.g., LocalWP site shell).

### Known Issues, Incomplete Items, or Follow-Up Notes
- `src/` was intentionally left untouched in `P04-T01`; `P04-T02` will consume `window.wppbEditorConfig.widgets` and `.icons` to power the TypeScript `widgetRegistry`, schema-driven **Content** tab (TipTap, `wp.media`, icon picker), and all 9 canvas widget preview renderers.
