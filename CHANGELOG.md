# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html) once releases begin.

---

## [Unreleased]

### Phase 01 — Plugin Foundation *(Implementation Complete — Pending PHP/LocalWP Verification)*

#### Added (`P01-T02`)
- WordPress Admin integration (`includes/Admin/AdminIntegration.php`): `"Edit with WP Page Builder"` row actions on supported post tables and a side launcher meta box in both Gutenberg and Classic Editor.
- Authenticated standalone editor entry point (`includes/Admin/EditorPage.php` at `wp-admin/admin.php?action=wppb_edit&post={id}`) with `edit_post` capability checks, `nocache_headers()`, `X-Frame-Options: SAMEORIGIN`, `wp_enqueue_media()` + footer media template print hooks, graceful missing-build guard, and typed `window.wppbEditorConfig` injection.
- Typed editor bootstrap config (`src/types/editorConfig.ts`) wired into `src/editor.tsx` and `src/components/EditorPlaceholder.tsx`.
- PHPUnit unit tests for admin URL formatting, access-control branches, asset metadata loading, and config assembly (`tests/php/Unit/AdminIntegrationTest.php`), plus expanded Jest unit tests (`tests/js/EditorPlaceholder.test.tsx`).

#### Changed (`P01-T02`)
- Raised minimum supported WordPress version from `6.5+` to `6.6+` (`ADR-013`) across plugin headers, `WPPB\Lifecycle`, `phpcs.xml.dist`, tests, and documentation to align with Core's `react-jsx-runtime` handle.

#### Added (`P01-T01`)
- WordPress plugin bootstrap (`wp-page-builder.php`) with PHP 8.1+ / WordPress 6.5+ version guards, PSR-4 fallback autoloading, and activation/deactivation hooks.
- Conservative uninstall routine (`uninstall.php`) honoring `ADR-008` (cleans plugin options by default while preserving `_wppb_*` post meta unless opted in).
- Core PHP classes `WPPB\Plugin` (`includes/Plugin.php`, default `page` support filterable via `wppb_supported_post_types`) and `WPPB\Lifecycle` (`includes/Lifecycle.php`).
- Composer (`composer.json`), PHPCS WPCS (`phpcs.xml.dist`), and PHPUnit (`phpunit.xml.dist`, `tests/php/Unit/LifecycleTest.php`) configuration.
- `@wordpress/scripts` build, strict TypeScript (`tsconfig.json`), ESLint, and Jest (`jest.config.js`) setup with minimal `src/editor.tsx` entry point (`build/editor.js` + `build/editor.asset.php`) and unit tests (`tests/js/EditorPlaceholder.test.tsx`).

### Phase 00 — Product Planning

#### Added
- Repository governance and AI coding agent operating manual (`AGENTS.md`).
- Project overview, LocalWP installation plan, and documentation index (`README.md`).
- Version control ignore rules for Node.js, Composer, WordPress builds, IDEs, and LocalWP artifacts (`.gitignore`).
- Product vision and long-term positioning (`docs/PRODUCT_VISION.md`).
- Strict MVP boundaries and explicit out-of-scope list (`docs/MVP_SCOPE.md`).
- Technical architecture, versioned JSON document schema, module boundaries, and technology trade-off analyses (`docs/TECHNICAL_ARCHITECTURE.md`).
- 11-phase incremental development roadmap with dependencies and exit gates (`docs/DEVELOPMENT_ROADMAP.md`).
- PHP (WPCS), TypeScript/React, CSS, and Git coding standards (`docs/CODING_STANDARDS.md`).
- Original editor UI/UX design system, interaction model, and accessibility guidelines (`docs/UI_UX_GUIDELINES.md`).
- Multi-layer automated testing and LocalWP manual verification strategy (`docs/TESTING_STRATEGY.md`).
- Threat model and WordPress security guidelines (`docs/SECURITY_GUIDELINES.md`).
- Originality policy, trademark checklist, GPLv2+ licensing notes, and third-party dependency ledger (`docs/COPYRIGHT_AND_LICENSING.md`).
- Architecture Decision Records (`ADR-001` through `ADR-012`) and pending decisions register (`docs/DECISIONS.md`).
- Standardized task template (`tasks/TASK_TEMPLATE.md`), reusable agent task execution prompt (`tasks/TASK_EXECUTION_PROMPT.md`), and Phase 00 checklist (`tasks/PHASE_00/README.md`).

#### Changed
- Refined Phase 00 architecture and UX specifications after architectural review: added Desktop auto-fit iframe scaling and collapsible panels for 1280px+ laptops, formalized two-slot (`wrapper` vs. `inner`) CSS selector scoping, specified `the_content` priority `20` and singular main-loop guards, documented standalone `wp.media` print hooks, moved `ADR-005` cross-iframe DnD spike to early Phase 02, added `ADR-010` (MVP draft/publish/preview lifecycle), `ADR-011` (TipTap rich-text editor), and `ADR-012` (Jest via `@wordpress/scripts`), hardened CSS `url(...)` sanitization rules, and clarified Phase 08 per-device visibility and Phase 10 release packaging.
