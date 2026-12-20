# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html) once releases begin.

---

## [Unreleased]

### Phase 04 — Widget System *(In Progress)*

#### Added (`P04-T01`)
- Curated 24-icon ISC-licensed SVG `IconRegistry` (`includes/Widgets/IconRegistry.php`, `ADR-007`) extracted from installed `lucide-react@1.94.0`.
- Extensible PHP widget architecture: `WidgetInterface`, `AbstractWidget` (schema default hydration, strict URL/HTML/color/dimension/rich-text sanitizers, canonical YouTube/Vimeo embed parser), `RenderContext`, and `WidgetRegistry` firing `wppb_register_widgets`.
- `ContainerWidget` and all 9 MVP core widgets under `includes/Widgets/Core/` (`heading`, `text`, `button`, `divider`, `spacer`, `icon`, `icon-box`, `image`, `video`).
- Wired registries into `WPPB\Plugin` and exposed serialized `widgets` + `icons` in `EditorPage::build_editor_config()`.
- Added PHPUnit tests (`tests/php/Unit/WidgetRegistryTest.php`, expanded `tests/php/Unit/AdminIntegrationTest.php`).

### Phase 03 — Layout Engine *(Implementation Complete — Pending LocalWP Verification)*

#### Added (`P03-T02`)
- Pure drop-intent resolution engine (`src/canvas/dropIntent.ts`: `computeDropIntent`, `getParentAxis`, `resolvePostRemovalIndex`, `isSameDropIntent`).
- Recursive nestable flexbox `Container` renderer (`src/canvas/ContainerElement.tsx`) with allowlisted semantic tags, hover/selected outlines, floating action pill (`Select Parent`, `Duplicate`, `Delete`), empty drop zone, and `2px`/`3px` `#0ea5e9` drop indicators.
- Wired `@dnd-kit/core` + `ADR-005` cross-iframe bridge (`ScaledIframePointerSensor` with click suppressor, `createIframeAwareMeasure`, `nestedPointerWithin`, `IframeScrollSync`, parent drag shield, `<DragOverlay>`) into `EditorShell`, `IframeViewport`, and draggable/clickable `LeftPanel` `Container` card.
- Minimal selected `Container` controls in `RightPanel` (Label, HTML Tag, Flex Direction `Column`/`Row`, Nesting Depth readout, quick actions) and `updateElement()` helper in `operations.ts` / `useEditorStore.ts`.
- Editor-only canvas container/selection/indicator styles in `assets/css/canvas-defaults.css` (keeping `assets/css/frontend-base.css` untouched).
- Unit/component tests (`tests/js/dropIntent.test.ts`, expanded `tests/js/EditorShell.test.tsx`).

#### Removed (`P03-T02`)
- Removed obsolete `src/canvas/IframeDndSpike.tsx` and `tests/js/IframeDndSpike.test.tsx` spike harness after integrating into `EditorShell` and `IframeViewport`.

#### Added (`P03-T01`)
- Schema-compliant element ID generator and validator (`src/utils/id.ts`, `/^el_[a-z0-9]{8,16}$/`).
- Pure React-free immutable document engine (`src/document/operations.ts`: `createContainerElement`, `insertElement`, `moveElement`, `removeElement`, `duplicateElement`, `getElementDepth`, `getSubtreeMaxHeight`, `getDescendantIds`, `isDescendant`, `validateDocumentInvariants`, max depth `10`, cycle prevention, orphan-free deletion).
- Layout mutation actions wired into `useEditorStore` (`addRootContainer`, `insertElement`, `moveElement`, `removeElement`, `duplicateElement`, `selectParent`).
- Unit tests (`tests/js/documentOperations.test.ts`, expanded `tests/js/useEditorStore.test.ts`).

### Phase 02 — Editor Shell *(Implementation Complete — Pending LocalWP Verification)*

#### Added (`P02-T02`)
- Scoped structural base stylesheet (`assets/css/frontend-base.css`, strictly under `.wppb-document`) and neutral editor iframe defaults (`assets/css/canvas-defaults.css`).
- Original light-neutral editor design tokens (`src/styles/tokens.css`) and workbench stylesheet (`src/styles/editor.css`) implementing the full-viewport `EditorShell` layout.
- Normalized `v1.0.0` document skeleton types (`src/types/document.ts`) and Zustand store skeleton (`src/store/useEditorStore.ts`).
- `EditorShell`, `TopToolbar` (Back to WordPress, panel toggles, title/status badge, Desktop/Tablet/Mobile viewport switcher with live auto-fit scale readout, Preview, placeholder Save Draft/Publish/Update), collapsible `LeftPanel` searchable catalog preview, collapsible `RightPanel` ("Page Settings" empty state), and isolated portal `IframeViewport` with auto-fit scaling and empty-canvas onboarding.
- Added `zustand` (`5.1.0`, MIT) and `lucide-react` (`1.94.0`, ISC), updated `docs/COPYRIGHT_AND_LICENSING.md`, and wired `build/editor.css` + iframe stylesheet URLs in `includes/Admin/EditorPage.php`.
- Unit and component tests (`tests/js/useEditorStore.test.ts`, `tests/js/EditorShell.test.tsx`, updated `tests/js/EditorPlaceholder.test.tsx` and `tests/php/Unit/AdminIntegrationTest.php`).

#### Added (`P02-T01`)
- Cross-iframe coordinate translation utilities (`src/canvas/iframeCoordinates.ts`) including `toClientRect()` plain enumerable rects to prevent `@dnd-kit/core`'s `{ ...domRect }` spread bug in real browsers.
- Reusable `@dnd-kit/core` scaled same-origin iframe bridge (`src/canvas/iframeDndBridge.ts`: `ScaledIframePointerSensor`, `createIframeAwareMeasure`, `nestedPointerWithin`, `isNodeInIframe`) and isolated spike harness (`src/canvas/IframeDndSpike.tsx`).
- Jest unit tests (`tests/js/iframeCoordinates.test.ts`, `tests/js/iframeDndBridge.test.ts`, `tests/js/IframeDndSpike.test.tsx`).
- Added `@dnd-kit/core` (`6.3.1`, MIT) and recorded its license in `docs/COPYRIGHT_AND_LICENSING.md`.
- Validated `ADR-005` / `PD-04` in real Chrome and updated `docs/DECISIONS.md` to Accepted.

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
