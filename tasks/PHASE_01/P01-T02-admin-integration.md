# Task Specification: `P01-T02` — WordPress 6.6+ Requirement Update, Admin Integration & Authenticated Editor Entry Point

---

## Metadata

- **Task ID:** `P01-T02`
- **Phase:** `Phase 01 — Plugin Foundation`
- **Status:** `Complete`
- **Depends On:** `P01-T01` (Complete)
- **Owner / Assigned Agent:** `Antigravity`

---

## 1. Objective

1. Update the minimum supported WordPress version from `6.5+` to `6.6+` across plugin code, tests, PHPCS config, and documentation (aligned with `@wordpress/scripts` v30's `react-jsx-runtime` script handle introduced in WordPress 6.6).
2. Implement WordPress Admin integration (`WPPB\Admin\AdminIntegration`) and the authenticated standalone editor shell endpoint (`WPPB\Admin\EditorPage` at `wp-admin/admin.php?action=wppb_edit&post={id}`) with strict capability checks, WordPress Media Library print hooks, and typed PHP-to-React bootstrap configuration.

---

## 2. Background and Context

`P01-T01` established the plugin bootstrap, PSR-4 autoloading, Composer/PHPUnit/PHPCS configs, and `@wordpress/scripts` build/lint/test pipeline emitting `build/editor.js` and `build/editor.asset.php`.

During `P01-T01`, inspecting `build/editor.asset.php` revealed that `@wordpress/scripts` v30 emits `'react-jsx-runtime'` (introduced in WordPress 6.6). The user approved raising our minimum WordPress requirement to `6.6+` and proceeding with `P01-T02`.

This task completes the WordPress admin entry points required by Phase 01 without implementing the Phase 02 visual `EditorShell`, REST API endpoints (Phase 06), or frontend rendering (Phase 07).

---

## 3. Relevant Documentation

- `AGENTS.md`
- `docs/MVP_SCOPE.md` (Section 2.1)
- `docs/TECHNICAL_ARCHITECTURE.md` (Sections 1, 2.1, 2.2, 4)
- `docs/DEVELOPMENT_ROADMAP.md` (Phase 01)
- `docs/CODING_STANDARDS.md`
- `docs/SECURITY_GUIDELINES.md` (Section 3.1 — Admin Editor Entry Point)
- `docs/TESTING_STRATEGY.md`
- `docs/DECISIONS.md` (`ADR-002`, `ADR-004`, `ADR-010`)

---

## 4. Files or Modules Involved

### Expected New Files
- `tasks/PHASE_01/P01-T02-admin-integration.md`
- `includes/Admin/AdminIntegration.php`
- `includes/Admin/EditorPage.php`
- `src/types/editorConfig.ts`
- `tests/php/Unit/AdminIntegrationTest.php`

### Expected Modified Files
- `wp-page-builder.php` (bump `Requires at least` and `WPPB_MIN_WP_VERSION` to `6.6`)
- `includes/Lifecycle.php` (bump `MIN_WP_VERSION` to `6.6`)
- `includes/Plugin.php` (register admin modules strictly when `is_admin()`)
- `phpcs.xml.dist` (bump `minimum_wp_version` to `6.6`)
- `tests/php/Unit/LifecycleTest.php` (update WP version boundary tests to `6.6`)
- `src/editor.tsx` (read typed `window.wppbEditorConfig` with fallback to `data-post-id`)
- `src/components/EditorPlaceholder.tsx` (display post title, ID, status, and Back to WordPress link)
- `tests/js/EditorPlaceholder.test.tsx` (test `window.wppbEditorConfig` bootstrap + fallback cases)
- Documentation updates: `README.md`, `CHANGELOG.md`, `AGENTS.md`, `docs/TECHNICAL_ARCHITECTURE.md`, `docs/DEVELOPMENT_ROADMAP.md`, `docs/SECURITY_GUIDELINES.md`, `docs/TESTING_STRATEGY.md`, `docs/DECISIONS.md`, `tasks/TASK_EXECUTION_PROMPT.md`, `tasks/PHASE_01/README.md`

---

## 5. Implementation Requirements

- [x] Bump minimum WordPress version from `6.5` to `6.6` in `wp-page-builder.php`, `includes/Lifecycle.php`, `phpcs.xml.dist`, `tests/php/Unit/LifecycleTest.php`, and all planning documents referencing the minimum WordPress version.
- [x] Create `includes/Admin/AdminIntegration.php` (`WPPB\Admin\AdminIntegration`):
  - Add `"Edit with WP Page Builder"` row action on `page_row_actions` and `post_row_actions` only when the post's type is in `Plugin::get_supported_post_types()`, status is not `'trash'`, and `current_user_can( 'edit_post', $post->ID )`.
  - Add a clean side meta box (`add_meta_boxes`) for supported post types (works in both Gutenberg Block Editor and Classic Editor) showing builder status and a primary `"Edit with WP Page Builder"` launch button.
- [x] Create `includes/Admin/EditorPage.php` (`WPPB\Admin\EditorPage`):
  - Hook `admin_action_wppb_edit` (`wp-admin/admin.php?action=wppb_edit&post={id}`).
  - Validate post ID (`absint`), post existence, non-trashed status, supported post type, and `current_user_can( 'edit_post', $post_id )`, calling `wp_die()` with HTTP `403` for unauthorized users and `400`/`404` for invalid/unsupported posts.
  - Send `nocache_headers()` and `send_frame_options_header()`.
  - Call `wp_enqueue_media( array( 'post' => $post_id ) )`, load `build/editor.asset.php` (failing gracefully with a clear admin message if the build is missing), enqueue `build/editor.js`, call `wp_set_script_translations()`, and inject `window.wppbEditorConfig` before the script.
  - Render a clean standalone HTML5 document containing `<div id="wppb-editor-root" data-post-id="..."></div>`, invoking `wp_print_styles()`, `print_head_scripts()`, `wp_print_footer_scripts()`, and `do_action( 'admin_print_footer_scripts' )` so `wp_print_media_templates()` runs properly, then exit cleanly.
- [x] Register `AdminIntegration` and `EditorPage` from `WPPB\Plugin::init()` strictly inside `if ( is_admin() )` (never loaded on public frontend requests).
- [x] Create `src/types/editorConfig.ts` and update `src/editor.tsx` & `src/components/EditorPlaceholder.tsx` to consume `window.wppbEditorConfig` safely.
- [x] Write PHPUnit unit tests (`tests/php/Unit/AdminIntegrationTest.php`) covering access validation errors, missing asset metadata handling, and config assembly; update Jest unit tests (`tests/js/EditorPlaceholder.test.tsx`).

---

## 6. Constraints

- Stay strictly within Phase 01 (`P01-T02`). Do **not** build Phase 02's `EditorShell`, panels, iframe canvas, Zustand store, REST controllers, or frontend rendering.
- Never enqueue `build/editor.js` or React on public frontend requests.
- Follow all WordPress security rules (`docs/SECURITY_GUIDELINES.md`): capability checks, output escaping (`esc_html`, `esc_attr`, `esc_url`), `nocache_headers()`, and `X-Frame-Options: SAMEORIGIN`.
- Do not introduce new third-party dependencies.

---

## 7. Acceptance Criteria

- [x] Minimum WordPress version is consistently `6.6+` across code, configs, tests, and documentation.
- [x] `AdminIntegration` adds the Pages row action and post editor meta box button exclusively for supported post types and authorized users.
- [x] `EditorPage` enforces `edit_post` capability + post validation, prints required media/script hooks, injects `window.wppbEditorConfig`, and renders `#wppb-editor-root` cleanly without WP Admin chrome.
- [x] `npm run typecheck`, `npm run lint:js`, `npm run test:js`, and `npm run build` all pass with zero errors.
- [x] Unit tests cover PHP access-control logic and JS editor bootstrap configuration.

---

## 8. Required Tests

### Automated Checks
- [ ] `npm run typecheck`
- [ ] `npm run lint:js`
- [ ] `npm run test:js`
- [ ] `npm run build`
- [ ] `composer test` *(run if PHP/Composer available; otherwise report Not Run)*
- [ ] `composer phpcs` *(run if PHP/Composer available; otherwise report Not Run)*

### Manual / LocalWP Checks
- [ ] In LocalWP (WP 6.6+, PHP 8.1+, `WP_DEBUG = true`): open **Pages**, verify `"Edit with WP Page Builder"` row action appears for an Administrator/Editor, click it, and confirm the standalone React placeholder mounts with the page title, ID, status, and `"Back to WordPress"` link with zero console errors or `debug.log` notices.
- [ ] Open a Page in the standard WordPress editor and confirm the `"WP Page Builder"` side box launches the editor cleanly.
- [ ] Test `wp-admin/admin.php?action=wppb_edit&post={id}` as a Subscriber (or logged-out user) and verify `403` / login redirect.
- [ ] Verify public frontend pages load zero `editor.js` or React scripts from our plugin.

---

## 9. Documentation Updates

- [x] `CHANGELOG.md`
- [x] `docs/DECISIONS.md`
- [x] `docs/TECHNICAL_ARCHITECTURE.md`, `docs/DEVELOPMENT_ROADMAP.md`, `docs/SECURITY_GUIDELINES.md`, `docs/TESTING_STRATEGY.md`, `README.md`, `tasks/TASK_EXECUTION_PROMPT.md` (WP 6.6+ bump)
- [x] `AGENTS.md`
- [x] `tasks/PHASE_01/README.md`

---

## 10. Completion Report

### Summary of Changes
- Raised the minimum WordPress version to `6.6+` (`ADR-013`) across plugin headers, `WPPB\Lifecycle`, `phpcs.xml.dist`, `tests/php/Unit/LifecycleTest.php`, and living documentation.
- Implemented `WPPB\Admin\AdminIntegration` (Pages/supported post row actions + Gutenberg/Classic-compatible side meta box launcher) and `WPPB\Admin\EditorPage` (`admin.php?action=wppb_edit&post={id}` with capability checks, `nocache_headers()`, `X-Frame-Options: SAMEORIGIN`, `wp_enqueue_media()`, footer media template print hooks, `build/editor.asset.php` validation, and `window.wppbEditorConfig` injection).
- Registered both admin classes strictly inside `is_admin()` in `WPPB\Plugin::init()`.
- Added typed `WppbEditorConfig` (`src/types/editorConfig.ts`) and wired `src/editor.tsx` & `src/components/EditorPlaceholder.tsx` to display post title, ID, status, and Back to WordPress link.
- Added PHPUnit tests (`tests/php/Unit/AdminIntegrationTest.php`) and expanded Jest tests (`tests/js/EditorPlaceholder.test.tsx`).

### Files Created / Modified
- Created: `includes/Admin/AdminIntegration.php`, `includes/Admin/EditorPage.php`, `src/types/editorConfig.ts`, `tests/php/Unit/AdminIntegrationTest.php`, `tasks/PHASE_01/P01-T02-admin-integration.md`.
- Modified: `wp-page-builder.php`, `includes/Lifecycle.php`, `includes/Plugin.php`, `phpcs.xml.dist`, `tests/php/Unit/LifecycleTest.php`, `src/editor.tsx`, `src/components/EditorPlaceholder.tsx`, `tests/js/EditorPlaceholder.test.tsx`, `AGENTS.md`, `README.md`, `CHANGELOG.md`, `docs/DECISIONS.md`, `docs/TECHNICAL_ARCHITECTURE.md`, `docs/DEVELOPMENT_ROADMAP.md`, `docs/SECURITY_GUIDELINES.md`, `docs/TESTING_STRATEGY.md`, `tasks/TASK_EXECUTION_PROMPT.md`, `tasks/PHASE_01/README.md`.

### Tests & Verification Executed
| Check / Command | Status | Notes / Output Summary |
| :--- | :--- | :--- |
| `npm run typecheck` | `Passed` | `tsc --noEmit` exited with code 0 (zero errors). |
| `npm run lint:js` | `Passed` | `wp-scripts lint-js src tests/js` exited with code 0 (zero errors/warnings). |
| `npm run test:js` | `Passed` | Jest (`wp-scripts test-unit-js`): 1 test suite passed, 6/6 tests passed. |
| `npm run build` | `Passed` | Emitted `build/editor.js` (1.21 KiB) and `build/editor.asset.php` (`dependencies`: `react-dom`, `react-jsx-runtime`, `wp-i18n`). |
| `composer test` | `Not Run` | `php` and `composer` binaries are not installed on PATH in this shell. |
| `composer phpcs` | `Not Run` | `php` and `composer` binaries are not installed on PATH in this shell. |
| LocalWP manual verification | `Not Run` | Requires local LocalWP WordPress site outside this headless shell. |

### Acceptance Criteria Verification
- [x] All JS/TS automated checks and builds verified.
- [ ] PHPUnit, PHPCS, and LocalWP runtime verification pending user execution on a machine with PHP 8.1+ / Composer / LocalWP.

### Known Issues, Incomplete Items, or Follow-Up Notes
- Phase 01 code implementation is complete, but the Phase 01 Exit Gate remains open until `composer test`, `composer phpcs`, and the LocalWP manual checks pass on your LocalWP environment.
