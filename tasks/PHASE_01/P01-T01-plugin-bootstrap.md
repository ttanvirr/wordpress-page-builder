# Task Specification: `P01-T01` — WordPress Plugin Bootstrap, PSR-4 Autoloading, and Build/Lint Tooling Setup

---

## Metadata

- **Task ID:** `P01-T01`
- **Phase:** `Phase 01 — Plugin Foundation`
- **Status:** `Complete`
- **Depends On:** `Phase 00 (Complete)`
- **Owner / Assigned Agent:** `Antigravity`

---

## 1. Objective

Create the installable WordPress plugin entry files (`wp-page-builder.php`, `uninstall.php`), core PSR-4 PHP bootstrap classes (`WPPB\Plugin`, `WPPB\Lifecycle`), Composer/PHPUnit/PHPCS configuration, and `@wordpress/scripts` + TypeScript + ESLint + Jest build and test pipeline with a minimal editor entry point (`src/editor.tsx`).

---

## 2. Background and Context

Phase 00 planning is complete and approved. The user approved starting `P01-T01` using the documented recommended defaults:
- `PD-01`: Provisional naming `WP Page Builder` / `wp-page-builder` (`WPPB\`, `WPPB_`, `wppb_`, `_wppb_*`, `wppb/v1`, `wppb-`, `wppb-editor-`).
- `PD-03`: Support `page` post type by default, filterable via `wppb_supported_post_types`.
- `PD-05` (`ADR-008`): Preserve `_wppb_document` post meta on uninstall by default; remove only plugin-level options/transients unless explicitly opted in.

Admin UI entry points (`Pages` row action, post editor button, and `admin.php?action=wppb_edit&post={id}`) will be implemented next in `P01-T02` to keep each task small and independently testable.

---

## 3. Relevant Documentation

- `AGENTS.md`
- `README.md`
- `docs/MVP_SCOPE.md`
- `docs/TECHNICAL_ARCHITECTURE.md` (Sections 2.2–2.4, 4)
- `docs/DEVELOPMENT_ROADMAP.md` (Phase 01)
- `docs/CODING_STANDARDS.md`
- `docs/SECURITY_GUIDELINES.md` (Section 6 — Plugin Lifecycle Security)
- `docs/TESTING_STRATEGY.md`
- `docs/COPYRIGHT_AND_LICENSING.md`
- `docs/DECISIONS.md` (`ADR-001`, `ADR-004`, `ADR-008`, `ADR-012`)

---

## 4. Files or Modules Involved

### Expected New Files
- `tasks/PHASE_01/README.md`
- `tasks/PHASE_01/P01-T01-plugin-bootstrap.md`
- `wp-page-builder.php`
- `uninstall.php`
- `includes/Plugin.php`
- `includes/Lifecycle.php`
- `composer.json`
- `phpcs.xml.dist`
- `phpunit.xml.dist`
- `tests/php/bootstrap.php`
- `tests/php/Unit/LifecycleTest.php`
- `package.json`
- `tsconfig.json`
- `jest.config.js`
- `src/editor.tsx`
- `src/components/EditorPlaceholder.tsx`
- `tests/js/setupTests.ts`
- `tests/js/EditorPlaceholder.test.tsx`

### Expected Modified Files
- `AGENTS.md` (update phase status banner)
- `README.md` (update Phase 01 status and verified npm/composer commands)
- `CHANGELOG.md` (add Phase 01 `P01-T01` entries)
- `docs/DECISIONS.md` (accept `ADR-008` and update `PD-01`/`PD-03`/`PD-05` status)
- `docs/COPYRIGHT_AND_LICENSING.md` (record exact installed versions & licenses of dev dependencies)

---

## 5. Implementation Requirements

- [x] Create `wp-page-builder.php` with valid WordPress plugin headers (`Requires at least: 6.5`, `Requires PHP: 8.1`, `License: GPL-2.0-or-later`, `Text Domain: wp-page-builder`), direct-access guard, constants (`WPPB_VERSION`, `WPPB_PLUGIN_FILE`, `WPPB_PLUGIN_DIR`, `WPPB_PLUGIN_URL`, `WPPB_MIN_PHP_VERSION`, `WPPB_MIN_WP_VERSION`), Composer autoloader + built-in PSR-4 fallback for `WPPB\`, graceful PHP/WP version checks, activation/deactivation hooks, and `plugins_loaded` bootstrap.
- [x] Create `uninstall.php` enforcing `WP_UNINSTALL_PLUGIN` guard and conservative uninstall policy (`ADR-008`: clean plugin options/transients, preserve `_wppb_document` post meta by default).
- [x] Create `includes/Lifecycle.php` (`WPPB\Lifecycle`) with `strict_types=1`, testable PHP/WP requirement check helpers, and safe `activate()`/`deactivate()` routines.
- [x] Create `includes/Plugin.php` (`WPPB\Plugin`) composition root with `get_supported_post_types()` (`apply_filters( 'wppb_supported_post_types', [ 'page' ] )`), textdomain loading, and clean initialization hook structure.
- [x] Configure `composer.json`, `phpcs.xml.dist` (WPCS with PSR-4 exception for `includes/` and `tests/php/`), `phpunit.xml.dist`, and initial PHPUnit tests in `tests/php/Unit/LifecycleTest.php`.
- [x] Configure `package.json` (`@wordpress/scripts`, TypeScript, `@testing-library/react`, `@testing-library/jest-dom`), `tsconfig.json` (`strict: true`, `noUncheckedIndexedAccess: true`, `noImplicitOverride: true`), and `jest.config.js` (`wp-scripts test-unit-js`).
- [x] Create minimal `src/editor.tsx` entry point compiling cleanly to `build/editor.js` + `build/editor.asset.php`, plus `src/components/EditorPlaceholder.tsx` and Jest unit tests in `tests/js/EditorPlaceholder.test.tsx`.

---

## 6. Constraints

- Stay strictly within Phase 01 (`P01-T01`); do **not** implement Phase 01 Task `P01-T02` (admin menus/endpoints), Phase 02 EditorShell, REST API, widgets, or frontend rendering.
- Never load React or editor scripts on public frontend pages.
- Do not install unnecessary dependencies; record every installed package and verified license in `docs/COPYRIGHT_AND_LICENSING.md`.
- Follow all WordPress security and coding standards (`docs/SECURITY_GUIDELINES.md`, `docs/CODING_STANDARDS.md`).
- Never claim PHP/Composer/LocalWP checks passed if those binaries/environments are unavailable locally; report truthfully.

---

## 7. Acceptance Criteria

- [x] `wp-page-builder.php` and `uninstall.php` follow WordPress plugin conventions, direct-access guards, and conservative uninstall policy.
- [x] `npm run typecheck` (`tsc --noEmit`), `npm run lint:js`, `npm run test:js`, and `npm run build` all execute and pass with zero errors.
- [x] `npm run build` produces `build/editor.js` and `build/editor.asset.php` (referencing WordPress externals `react-dom`, `react-jsx-runtime`, and `wp-i18n`).
- [x] `composer.json`, `phpcs.xml.dist`, `phpunit.xml.dist`, and PHPUnit tests are cleanly structured and ready for PHP 8.1+ / Composer execution (not executed here due to absent local `php`/`composer` binaries).
- [x] All documentation updates are completed cleanly.

---

## 8. Required Tests

### Automated Checks
- [ ] `npm run typecheck` (`tsc --noEmit`)
- [ ] `npm run lint:js` (`wp-scripts lint-js`)
- [ ] `npm run test:js` (`wp-scripts test-unit-js`)
- [ ] `npm run build` (`wp-scripts build src/editor.tsx`)
- [ ] `composer phpcs` *(run if PHP/Composer available; otherwise report Not Run)*
- [ ] `composer test` *(run if PHP/Composer available; otherwise report Not Run)*

### Manual / LocalWP Checks
- [ ] Symlink repository into a LocalWP site's `wp-content/plugins/wp-page-builder/`, activate plugin in WordPress Admin with `WP_DEBUG = true`, and verify zero notices/warnings in `wp-content/debug.log`.

---

## 9. Documentation Updates

- [x] `CHANGELOG.md`
- [x] `docs/DECISIONS.md`
- [x] `docs/COPYRIGHT_AND_LICENSING.md`
- [x] `README.md`
- [x] `AGENTS.md`
- [x] `tasks/PHASE_01/README.md`

---

## 10. Completion Report

### Summary of Changes
- Bootstrapped the WordPress plugin foundation (`wp-page-builder.php`, `uninstall.php`, `includes/Plugin.php`, `includes/Lifecycle.php`) with PHP 8.1+ / WordPress 6.5+ guards, built-in PSR-4 fallback autoloading, default `page` post-type support (`wppb_supported_post_types`), and conservative uninstall policy (`ADR-008`).
- Configured PHP tooling (`composer.json`, `phpcs.xml.dist`, `phpunit.xml.dist`, `tests/php/bootstrap.php`, `tests/php/Unit/LifecycleTest.php`).
- Configured and verified the JS/TS toolchain (`package.json`, `tsconfig.json`, `jest.config.js`, `src/editor.tsx`, `src/components/EditorPlaceholder.tsx`, `tests/js/setupTests.ts`, `tests/js/EditorPlaceholder.test.tsx`) emitting `build/editor.js` and `build/editor.asset.php`.

### Files Created / Modified
- Created: `wp-page-builder.php`, `uninstall.php`, `includes/Plugin.php`, `includes/Lifecycle.php`, `composer.json`, `phpcs.xml.dist`, `phpunit.xml.dist`, `tests/php/bootstrap.php`, `tests/php/Unit/LifecycleTest.php`, `package.json`, `package-lock.json`, `tsconfig.json`, `jest.config.js`, `src/editor.tsx`, `src/components/EditorPlaceholder.tsx`, `tests/js/setupTests.ts`, `tests/js/EditorPlaceholder.test.tsx`, `tasks/PHASE_01/README.md`, `tasks/PHASE_01/P01-T01-plugin-bootstrap.md`.
- Modified: `AGENTS.md`, `README.md`, `CHANGELOG.md`, `docs/DECISIONS.md`, `docs/COPYRIGHT_AND_LICENSING.md`.

### Tests & Verification Executed
| Check / Command | Status | Notes / Output Summary |
| :--- | :--- | :--- |
| `npm run typecheck` | `Passed` | `tsc --noEmit` exited with code 0 (zero errors). |
| `npm run lint:js` | `Passed` | `wp-scripts lint-js src tests/js` exited with code 0 (zero errors/warnings; non-fatal TS 5.9.3 version notice from `@typescript-eslint/typescript-estree`). |
| `npm run test:js` | `Passed` | Jest (`wp-scripts test-unit-js`): 1 test suite passed, 4/4 tests passed. |
| `npm run build` | `Passed` | Emitted `build/editor.js` (752 bytes) and `build/editor.asset.php` (`dependencies`: `react-dom`, `react-jsx-runtime`, `wp-i18n`). |
| `composer test` | `Not Run` | `php` and `composer` binaries are not installed on PATH in this environment. |
| `composer phpcs` | `Not Run` | `php` and `composer` binaries are not installed on PATH in this environment. |
| LocalWP manual activation | `Not Run` | Requires local WordPress/LocalWP runtime outside this headless shell. |

### Acceptance Criteria Verification
- [x] All automated JS/TS acceptance criteria verified (`typecheck`, `lint:js`, `test:js`, `build`).
- [ ] PHPUnit, PHPCS, and LocalWP activation require user verification on a machine with PHP 8.1+ / Composer / LocalWP.

### Known Issues, Incomplete Items, or Follow-Up Notes
- **WordPress 6.5 vs. 6.6 `react-jsx-runtime` note:** `@wordpress/scripts` v30 compiles modern React JSX using the automatic runtime, so `build/editor.asset.php` declares `react-jsx-runtime` (introduced in **WordPress 6.6**). Before `P01-T02` enqueues `build/editor.js`, confirm whether to bump our minimum WordPress target to `6.6+` (recommended) or configure classic JSX transform for `6.5` compatibility.
- **PHP/Composer/LocalWP verification pending:** Run `composer install && composer test && composer phpcs` in an environment with PHP 8.1+ and Composer, and verify plugin activation on LocalWP with `WP_DEBUG = true`.
