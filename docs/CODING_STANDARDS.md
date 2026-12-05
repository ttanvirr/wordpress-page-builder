# Coding Standards

All code in WP Page Builder must be consistent, readable, strictly typed where applicable, and compliant with WordPress ecosystem standards.

---

## 1. General Engineering Principles

- **Clarity over cleverness:** Write straightforward code that another developer or AI agent can read and verify in seconds.
- **Small, focused units:** Keep classes, components, and functions single-purpose. If a React component or PHP method handles both data validation, state mutation, and markup rendering, split it.
- **Explicit error handling:** Never swallow exceptions silently or ignore `WP_Error` returns. Return structured errors to callers and log diagnostics cleanly when `WP_DEBUG` is enabled.
- **No dead code:** Do not leave commented-out code blocks, unused imports, or speculative stubs for out-of-scope features.
- **Deterministic naming:** Use the provisional prefixes defined in `AGENTS.md` (`WPPB\`, `WPPB_`, `wppb_`, `_wppb_`, `wppb-`, `wppb-editor-`, `wp-page-builder`) consistently everywhere.

---

## 2. PHP Standards (`includes/`, `wp-page-builder.php`, `uninstall.php`)

### 2.1 Language & Typing
- Minimum target: **PHP 8.1+**.
- Declare `declare(strict_types=1);` at the top of every PHP class file under `includes/`.
- Always specify parameter types, return types, and typed class properties.
- Use PHP 8.1 backed enums or `final class` constants for closed sets (e.g., `Breakpoint`, `NodeType`).
- Follow **PSR-4** autoloading (`WPPB\` → `includes/`), one class/interface/enum per file, PascalCase file names matching class names (e.g., `includes/Renderer/DocumentRenderer.php`).

### 2.2 WordPress Coding Standards (WPCS)
- Conform to **WordPress Coding Standards (`WordPress-Core`, `WordPress-Docs`, `WordPress-Extra`)** enforced via `phpcs` (configured in Phase 01), with PSR-4 file-naming exception enabled for `includes/`.
- Always prefix global functions, constants, hooks, script/style handles, REST routes, and meta keys with `wppb_` / `WPPB_` / `_wppb_`.
- Use WordPress core APIs instead of raw PHP equivalents where WordPress provides safer wrappers:
  - `wp_json_encode()` instead of `json_encode()`
  - `wp_slash()` before `update_post_meta()` for JSON payloads
  - `wp_unslash()` before sanitizing `$_GET` / `$_POST`
  - `wp_kses()` / `esc_html()` / `esc_attr()` / `esc_url()` on output
  - `wp_enqueue_script()` / `wp_enqueue_style()` / `wp_add_inline_style()` instead of echoing `<script>` or `<style>` tags manually
- Internationalization (i18n): Wrap all user-facing strings in `__()`, `esc_html__()`, `esc_attr__()`, or `_x()` with text domain `'wp-page-builder'`. Never pass dynamic variables as the text domain or translation string.

### 2.3 Documentation Comments
- Every public class, interface, method, and custom WordPress action/filter hook must have a concise PHPDoc block explaining purpose, parameters, return type, and `@since` tag once versioned.
- Avoid redundant comments that merely restate the method signature; explain *why* and any non-obvious WordPress invariants.

---

## 3. TypeScript & React Standards (`src/`)

### 3.1 TypeScript Strictness
- Enable `"strict": true`, `"noUncheckedIndexedAccess": true`, and `"noImplicitOverride": true` in `tsconfig.json` (Phase 01).
- Never use `any` unless bridging an untyped WordPress global (e.g., `wp.media`), in which case isolate it inside a dedicated typed adapter module with a brief comment.
- Model the document schema, widget schemas, style tokens, and REST payloads with explicit interfaces/discriminated unions in `src/types/`.
- Keep pure document transformations (`src/document/`) and style compilation (`src/styling/`) **100% free of React imports** so they remain fast and easy to unit-test.

### 3.2 React & Component Architecture
- Use functional components and hooks exclusively.
- Name component files in PascalCase (`EditorShell.tsx`, `SpacingControl.tsx`); name hooks `use*.ts` (`useKeyboardShortcuts.ts`); name pure utility/logic modules in camelCase (`operations.ts`, `cssCompiler.ts`).
- Subscribe to Zustand stores with narrow selectors (`useEditorStore((state) => state.document.elements[id])`) to avoid full-canvas re-renders on single-field edits.
- Never use `dangerouslySetInnerHTML` in the editor unless rendering explicitly sanitized rich-text widget preview content (passed through a strict allowlist sanitizer matching PHP's `wp_kses` rules).
- Keep all editor UI strings wrapped with `@wordpress/i18n` (`__( 'Save', 'wp-page-builder' )`).

### 3.3 Linting & Formatting
- Enforce ESLint (`@wordpress/eslint-plugin` + TypeScript ESLint rules) and Prettier via `@wordpress/scripts` presets.
- Zero ESLint errors and zero `tsc --noEmit` errors are allowed on task completion.

---

## 4. CSS Standards (Editor UI & Frontend Output)

### 4.1 Strict Separation of Concerns
- **Editor UI CSS (`src/`):**
  - Prefix all editor UI classes with `.wppb-editor-` (or use CSS Modules scoped to editor components).
  - Drive colors, spacing, radii, typography, and z-index layers from CSS custom properties defined in `src/styles/tokens.css` (e.g., `--wppb-ui-bg`, `--wppb-ui-accent`).
- **Frontend Base CSS (`assets/css/frontend-base.css`):**
  - Every single selector **must** be scoped under `.wppb-document` (e.g., `.wppb-document .wppb-widget-button`).
  - **Forbidden:** Global resets (`*`, `html`, `body`, `h1`, `p`, `a`, `img`, `button`) outside `.wppb-document`.
  - Keep specificity intentionally low (single-class or two-class selectors, avoid `!important`) so site owners and themes can predictably customize styles when desired.
- **Generated Element CSS (`CssCompiler`):**
  - Always scope to `.wppb-doc-{post_id} .wppb-el-{element_id}` (wrapper target) or `.wppb-doc-{post_id} .wppb-el-{element_id} {innerSelector}` (widget inner target per `styleTargetMap` in `docs/TECHNICAL_ARCHITECTURE.md`).
  - Always emit deterministic property order and descending breakpoints (Desktop base → Tablet `<= 1024px` → Mobile `<= 767px`).

---

## 5. Git & Commit Conventions

- **Small, task-aligned commits:** Each commit should represent one cohesive unit of work tied to a Task ID (e.g., `P01-T02`).
- **Commit Message Format (Conventional Commits):**
  ```text
  <type>(<scope>): <concise imperative summary>

  Task: P01-T02
  ```
  - Allowed types: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `security`, `perf`.
  - Scopes: `docs`, `plugin`, `editor`, `canvas`, `layout`, `widgets`, `styling`, `rest`, `renderer`, `responsive`, `tests`.
- **Never commit:** `node_modules/`, `vendor/`, `build/`, local `.env` files, LocalWP database dumps, or IDE personal settings (enforced via `.gitignore`).
- **Pull / Review Readiness:** Every completed task must leave the repository in a clean, buildable, test-passing state with updated documentation where relevant.
