# Task Specification: `P02-T02` — Design Tokens, Zustand Store Skeleton, `EditorShell` Layout & `IframeViewport`

---

## Metadata

- **Task ID:** `P02-T02`
- **Phase:** `Phase 02 — Editor Shell`
- **Status:** `Complete`
- **Depends On:** `P02-T01` (Complete — `ADR-005` Accepted)
- **Owner / Assigned Agent:** `Antigravity`

---

## 1. Objective

Build the complete Phase 02 visual editor workspace (`EditorShell`): original light-neutral design tokens (`src/styles/tokens.css`), Zustand store skeleton, Top Toolbar, collapsible Left Widget Panel shell, collapsible Right Contextual Inspector shell ("Page Settings" empty state), and isolated scaled same-origin `IframeViewport` loading `assets/css/frontend-base.css` and `assets/css/canvas-defaults.css`, wired into `src/editor.tsx` and `includes/Admin/EditorPage.php`.

---

## 2. Background and Context

`P02-T01` empirically validated `@dnd-kit/core` (`6.3.1`, MIT) with a scaled same-origin `about:blank` iframe (`ADR-005` Accepted, `PD-04` resolved) and produced reusable helpers in `src/canvas/iframeCoordinates.ts` and `src/canvas/iframeDndBridge.ts`.

With `ADR-005` locked in, `P02-T02` delivers the remaining Phase 02 Editor Shell deliverables cleanly without implementing Phase 03's layout engine/drag-and-drop insertion, Phase 04's Widget Registry, Phase 05's Style Engine, Phase 06's REST persistence, or Phase 09's Undo/Redo history.

---

## 3. Relevant Documentation

- `AGENTS.md`
- `docs/MVP_SCOPE.md` (Section 2.2)
- `docs/TECHNICAL_ARCHITECTURE.md` (Sections 1, 2.5, 2.7, 3, 4)
- `docs/DEVELOPMENT_ROADMAP.md` (Phase 02)
- `docs/CODING_STANDARDS.md` (Sections 3, 4)
- `docs/UI_UX_GUIDELINES.md` (all sections)
- `docs/SECURITY_GUIDELINES.md`
- `docs/COPYRIGHT_AND_LICENSING.md`
- `docs/DECISIONS.md` (`ADR-002`, `ADR-005`, `ADR-006`, `ADR-009`, `ADR-010`)

---

## 4. Files or Modules Involved

### Expected New Files
- `tasks/PHASE_02/P02-T02-editor-shell-and-viewport.md`
- `assets/css/frontend-base.css` (strictly scoped under `.wppb-document`)
- `assets/css/canvas-defaults.css` (neutral defaults loaded inside editor iframe only)
- `src/styles/tokens.css` (original `--wppb-ui-*` design tokens)
- `src/styles/editor.css` (all `.wppb-editor-*` workspace styles)
- `src/types/document.ts` (minimal normalized `v1.0.0` document schema types + starter document factory)
- `src/store/useEditorStore.ts` (Zustand store skeleton)
- `src/editor/TopToolbar.tsx`
- `src/editor/LeftPanel.tsx`
- `src/editor/RightPanel.tsx`
- `src/canvas/IframeViewport.tsx`
- `src/editor/EditorShell.tsx`
- `tests/js/useEditorStore.test.ts`
- `tests/js/EditorShell.test.tsx`

### Expected Modified Files
- `package.json` & `package-lock.json` (add `zustand`, `lucide-react`)
- `src/types/editorConfig.ts` (optional `frontendBaseCssUrl` & `canvasDefaultsCssUrl`)
- `src/editor.tsx` (hydrate store & mount `EditorShell`)
- `includes/Admin/EditorPage.php` (enqueue `build/editor.css` if built; pass iframe stylesheet URLs in config)
- `tests/js/EditorPlaceholder.test.tsx` (update `mountEditor` tests for `EditorShell` while keeping `EditorPlaceholder` tests passing)
- `tests/php/Unit/AdminIntegrationTest.php` (cover optional CSS URL fields in `build_editor_config`)
- `docs/COPYRIGHT_AND_LICENSING.md`, `CHANGELOG.md`, `tasks/PHASE_02/README.md`, `docs/DEVELOPMENT_ROADMAP.md`

---

## 5. Implementation Requirements

- [x] Install `zustand` (`5.1.0`, MIT) and `lucide-react` (`1.94.0`, ISC); record exact installed versions and verified licenses in `docs/COPYRIGHT_AND_LICENSING.md`.
- [x] Create `assets/css/frontend-base.css` with every selector strictly scoped under `.wppb-document` (zero global resets outside `.wppb-document`).
- [x] Create `assets/css/canvas-defaults.css` for neutral editor iframe document styling (loaded only inside the editor iframe).
- [x] Create `src/styles/tokens.css` with all `--wppb-ui-*` tokens from `docs/UI_UX_GUIDELINES.md` and `src/styles/editor.css` with `.wppb-editor-*` layout/control/panel/toolbar/accessibility styles (`:focus-visible`, `100vw × 100vh`, `overflow: hidden`, zero WP Admin chrome leaks).
- [x] Create `src/types/document.ts` matching `schemaVersion: "1.0.0"` (`ADR-006`) and `src/store/useEditorStore.ts` containing `document`, `selectedElementId`, `activeDevice`, `isDirty`, `saveStatus`, `postStatus`, `postTitle`, `canPublish`, `backUrl`, `previewUrl`, panel toggles, placeholder notice state, and focused actions.
- [x] Build `TopToolbar`: Back to WordPress link, Left/Right panel collapse toggles (`aria-label`, `aria-expanded`), Post Title + status badge + unsaved dot, Desktop (`1280px`) / Tablet (`768px`) / Mobile (`375px`) viewport toggles with live auto-fit scale readout (`e.g. 1280px · 53%`), Preview button/link, and status-aware Save Draft / Publish / Update controls wired to honest placeholder feedback until Phase 06.
- [x] Build collapsible `LeftPanel` (`260px`) with search input and clean category placeholder layout (`Layout`, `Basic`, `Media`) indicating real elements/widgets arrive in Phases 03–04.
- [x] Build collapsible `RightPanel` (`300px`) showing clean `"Page Settings"` empty state (document title, post status, builder status note).
- [x] Build `IframeViewport` using `computeFitScale` (`src/canvas/iframeCoordinates.ts`) + `ResizeObserver` + same-origin `about:blank` `<iframe>` via `ReactDOM.createPortal`, loading `frontend-base.css` and `canvas-defaults.css` (with minimal inline structural fallback when URLs are absent, e.g., tests), plus empty-canvas onboarding card (`"Add Your First Container"` with honest Phase 03 placeholder notice).
- [x] Build `EditorShell` with accessible `aria-live="polite"` status notice region and wire it into `src/editor.tsx`.
- [x] Update `includes/Admin/EditorPage.php` to enqueue `build/editor.css` (when present) and expose `frontendBaseCssUrl` / `canvasDefaultsCssUrl` in `window.wppbEditorConfig` without breaking existing `AdminIntegrationTest` callers.
- [x] Add unit/component tests for `useEditorStore`, `EditorShell`, panel toggles, viewport switching, scale calculation updates, and empty states.

---

## 6. Constraints

- Stay strictly within Phase 02. Do **not** build Phase 03 document operations/drag-and-drop insertion, Phase 04 Widget Registry/9 widgets, Phase 05 Style Engine, Phase 06 REST API persistence, or Phase 09 Undo/Redo.
- Keep `src/types/document.ts` and `src/store/useEditorStore.ts` free of React component imports (except Zustand's hook binding).
- Scope every selector in `assets/css/frontend-base.css` under `.wppb-document` and every editor selector under `.wppb-editor-`.
- Keep all files LF-terminated (`eol=lf`).

---

## 7. Acceptance Criteria

- [x] `EditorShell` renders full-viewport (`100vw × 100vh`) with zero horizontal scrollbars at `1280px+` desktop screens and keeps Desktop iframe `innerWidth === 1280` (scaled via `transform: scale(...)`).
- [x] Switching Desktop / Tablet / Mobile resizes the iframe virtual width cleanly; collapsing Left/Right panels updates Desktop auto-fit scale.
- [x] Styles inside the iframe do not leak into the editor shell, and editor styles do not leak into the iframe.
- [x] `npm run typecheck`, `npm run lint:js`, `npm run test:js`, and `npm run build` all pass cleanly, producing `build/editor.js`, `build/editor.css`, and `build/editor.asset.php`.
- [x] Live Chrome check verifies layout at `1280×800`, panel toggles, device toggles, scale updates, style isolation, and zero JS runtime errors from our app.

---

## 8. Required Tests

### Automated Checks
- [x] `npm run typecheck`
- [x] `npm run lint:js`
- [x] `npm run test:js`
- [x] `npm run build`

### Browser / Runtime Verification
- [x] Standalone Chrome check of compiled `EditorShell` at `1280×800` verifying: no horizontal scrollbar on Desktop, Desktop virtual `1280px` scale readout updates when collapsing Left/Right panels (`53% → 73% → 96%`), Tablet `768px` / Mobile `375px` toggle cleanly, style isolation between shell and iframe, placeholder Save/Publish/Add Container feedback works cleanly, and zero React/`wppb` runtime errors.
- [ ] LocalWP manual check (ready to run together with Phase 01 checks on `wp-builder-dev`).

---

## 9. Documentation Updates

- [x] `docs/COPYRIGHT_AND_LICENSING.md` (`zustand`, `lucide-react`)
- [x] `CHANGELOG.md`
- [x] `tasks/PHASE_02/README.md`
- [x] `docs/DEVELOPMENT_ROADMAP.md` *(Phase 02 left open pending LocalWP check)*

---

## 10. Completion Report

### Summary of Changes
- Implemented the full Phase 02 `EditorShell` workbench: original light-neutral design tokens (`src/styles/tokens.css`), workbench styles (`src/styles/editor.css`), scoped structural base CSS (`assets/css/frontend-base.css`), neutral iframe canvas defaults (`assets/css/canvas-defaults.css`), normalized `v1.0.0` document skeleton types (`src/types/document.ts`), and Zustand store skeleton (`src/store/useEditorStore.ts`).
- Built `TopToolbar`, collapsible `LeftPanel` (searchable element catalog preview), collapsible `RightPanel` ("Page Settings" empty state), isolated portal `IframeViewport` (Desktop/Tablet auto-fit scaling via `computeFitScale` + `ResizeObserver`), and `EditorShell` (accessible `aria-live` toast region), wired into `src/editor.tsx` and `includes/Admin/EditorPage.php`.
- Installed `zustand` (`5.1.0`, MIT) and `lucide-react` (`1.94.0`, ISC), recording both in `docs/COPYRIGHT_AND_LICENSING.md`.
- Visually verified the compiled `EditorShell` in real Chrome at `1280×800` and applied 3 follow-up polish fixes (search input `id`/`name`, capitalized Status in Page Settings, and Tablet auto-fit scaling to eliminate clipping at `1280px` with both panels open).

### Files Created / Modified
- Created: `tasks/PHASE_02/P02-T02-editor-shell-and-viewport.md`, `assets/css/frontend-base.css`, `assets/css/canvas-defaults.css`, `src/styles/tokens.css`, `src/styles/editor.css`, `src/types/document.ts`, `src/store/useEditorStore.ts`, `src/editor/TopToolbar.tsx`, `src/editor/LeftPanel.tsx`, `src/editor/RightPanel.tsx`, `src/canvas/IframeViewport.tsx`, `src/editor/EditorShell.tsx`, `tests/js/useEditorStore.test.ts`, `tests/js/EditorShell.test.tsx`.
- Modified: `package.json`, `package-lock.json`, `src/types/editorConfig.ts`, `src/editor.tsx`, `includes/Admin/EditorPage.php`, `tests/php/Unit/AdminIntegrationTest.php`, `tests/js/EditorPlaceholder.test.tsx`, `docs/COPYRIGHT_AND_LICENSING.md`, `CHANGELOG.md`, `tasks/PHASE_02/README.md`.

### Tests & Verification Executed
| Check / Command | Status | Notes / Output Summary |
| :--- | :--- | :--- |
| `npm run typecheck` | `Passed` | `tsc --noEmit` exited with code 0 (zero errors). |
| `npm run lint:js` | `Passed` | `0` errors, `0` warnings (run outside sandbox due to `cosmiconfig` access to `C:\Users\Backspace\.config\babelrc`). |
| `npm run test:js` | `Passed` | Jest: `6/6` suites passed, `31/31` tests passed. |
| `npm run build` | `Passed` | Emitted `build/editor.js` (`27.7 KiB`), `build/editor.css`, `build/editor-rtl.css`, and `build/editor.asset.php`. |
| LF line endings check | `Passed` | `0` CRLF files across all 23 new/modified files. |
| Standalone Chrome check (`1280×800`) | `Passed` | Verified zero toolbar clipping, Desktop `53% → 73% → 96%` on panel collapse, `Active @media: Desktop (>1024px)` / `Tablet (<=1024px)` / `Mobile (<=767px)`, and Save Draft + Add Container toast notices. *(Pre-polish check noted Tablet `100%` horizontal scrollbar at `1280×800` with both panels open; Tablet auto-fit scaling added afterward.)* |
| `composer test` / `composer phpcs` | `Not Run` | `php` and `composer` not installed on `PATH`. |
| LocalWP manual verification | `Not Run` | Ready for combined Phase 01 + Phase 02 walkthrough on `wp-builder-dev`. |

### Acceptance Criteria Verification
- [x] All automated JS/TS criteria and standalone Chrome visual checks passed.
- [ ] LocalWP runtime verification and PHP checks (`composer test`, `composer phpcs`) remain open before closing Phase 01 / Phase 02.

### Known Issues, Incomplete Items, or Follow-Up Notes
- **Polish re-check:** Tablet auto-fit scaling, search input `id`/`name`, and capitalized Page Settings status were applied right after the Chrome visual pass and covered by automated checks (`typecheck`, `lint:js`, `test:js`, `build`); visually confirm on LocalWP.
- **Note on CDP clicks at `53%` scale:** DevTools' automated `click` tool hit-tested inaccurately inside CSS `scale(0.53)` iframes (same quirk noted in `P02-T01`), while `96%` and `100%` clicked cleanly — confirm normal human mouse clicks inside the `53%`-scaled Desktop iframe in LocalWP.
