# Task Specification: `P03-T02` — Nestable `Container` Rendering, Live Cross-Iframe Drag-and-Drop & Selection Overlay

---

## Metadata

- **Task ID:** `P03-T02`
- **Phase:** `Phase 03 — Layout Engine`
- **Status:** `Complete`
- **Depends On:** `P02-T01` (`ADR-005`), `P02-T02` (`EditorShell`), `P03-T01` (`operations.ts`)
- **Owner / Assigned Agent:** `Antigravity`

---

## 1. Objective

Connect `@dnd-kit/core` and the `ADR-005` scaled cross-iframe bridge into `EditorShell` / `IframeViewport`, implement recursive nestable flexbox `Container` rendering with editor selection overlays and quick actions, enable drag-and-drop insertion/reordering/reparenting with exact visual drop indicators, provide minimal Container inspector controls in `RightPanel`, and remove the obsolete `IframeDndSpike` demo harness.

---

## 2. Background and Context

`P03-T01` established the pure immutable normalized document engine (`src/document/operations.ts`) and wired layout actions into `useEditorStore`. `P02-T01` empirically validated `@dnd-kit/core` (`6.3.1`, MIT) with a scaled same-origin iframe (`toClientRect`, `ScaledIframePointerSensor`, `nestedPointerWithin`, parent drag shield).

`P03-T02` completes Phase 03's interactive layout engine so users can visually build, nest (up to depth 10), reorder, reparent, duplicate, delete, and inspect flexbox `Container` hierarchies inside the isolated canvas.

---

## 3. Relevant Documentation

- `AGENTS.md`
- `docs/MVP_SCOPE.md` (Section 2.3)
- `docs/TECHNICAL_ARCHITECTURE.md` (Sections 2.5, 2.6, 3)
- `docs/DEVELOPMENT_ROADMAP.md` (Phase 03)
- `docs/UI_UX_GUIDELINES.md` (Sections 3.2–3.4, 5)
- `docs/CODING_STANDARDS.md`
- `docs/TESTING_STRATEGY.md` (Section 2.1)
- `docs/DECISIONS.md` (`ADR-005`, `ADR-006`)

---

## 4. Files or Modules Involved

### Expected New Files
- `tasks/PHASE_03/P03-T02-container-dnd-and-selection.md`
- `src/canvas/dropIntent.ts` (pure React-free drop slot & post-removal index math)
- `src/canvas/ContainerElement.tsx` (recursive flexbox Container renderer, hover/selection overlay, quick toolbar, drop indicator)
- `tests/js/dropIntent.test.ts`

### Expected Modified Files
- `assets/css/canvas-defaults.css` (editor-only container, selection overlay, empty drop-zone, and drop-indicator styles; **never** in `frontend-base.css`)
- `src/document/operations.ts` (add `updateElement` pure helper for container tag/label/flexDirection edits)
- `src/store/useEditorStore.ts` (expose `updateElement` action)
- `src/canvas/IframeViewport.tsx` (accept `iframeRef` & `dropIntent`, render root drop zone + recursive `ContainerElement` tree, drag shield during palette drags)
- `src/editor/EditorShell.tsx` (mount `DndContext`, `ScaledIframePointerSensor`, `IframeScrollSync`, `DragOverlay`, live `dropIntent` tracking, and `Escape` deselection)
- `src/editor/LeftPanel.tsx` (make `Container` card draggable via `useDraggable` + click-to-insert)
- `src/editor/RightPanel.tsx` (minimal selected `Container` controls: Label, HTML Tag, Direction `column`/`row`, depth readout, Select Parent / Duplicate / Delete)
- `tests/js/EditorShell.test.tsx` (cover adding root/nested containers, selection overlay actions, duplicate/delete, inspector controls, click-to-insert)
- `CHANGELOG.md`, `tasks/PHASE_03/README.md`

### Removed Obsolete Files
- `src/canvas/IframeDndSpike.tsx` (superseded by live `EditorShell` + `IframeViewport` integration)
- `tests/js/IframeDndSpike.test.tsx`

---

## 5. Implementation Requirements

- [x] Implement pure `src/canvas/dropIntent.ts` computing `before` / `after` / `inside` drop intents (horizontal line for `column`, vertical line for `row`), root-canvas insertion slots, cycle rejection, and `resolvePostRemovalIndex()`.
- [x] Add pure `updateElement()` helper to `src/document/operations.ts` and expose it in `useEditorStore.ts`.
- [x] Implement `src/canvas/ContainerElement.tsx`:
  - Renders allowlisted semantic tag (`div`, `section`, `article`, `header`, `footer`, `main`).
  - Applies container flexbox layout (`display: flex`, `flexDirection`, `gap`, etc.).
  - Supports click and keyboard (`Enter`/`Space`) selection, hover dashed outline, selected `2px` blue outline, floating label pill + `Select Parent`, `Duplicate`, `Delete`.
  - Empty container displays dashed `"Drop elements here"` target (editor-only).
  - Visual `#0ea5e9` drop indicator bar for exact insertion before/after or highlight ring for dropping inside.
- [x] Wire `DndContext`, `ScaledIframePointerSensor` (`distance: 5` + capture click suppressor), `createIframeAwareMeasure`, `nestedPointerWithin`, `IframeScrollSync`, parent drag shield, and `<DragOverlay>` into `EditorShell.tsx` and `IframeViewport.tsx`.
- [x] Enable `Container` card in `LeftPanel.tsx` for both drag-to-canvas and accessible click-to-insert (into selected container, or root if none selected).
- [x] Add minimal selected-Container inspector controls in `RightPanel.tsx` (Label, HTML tag, Flex Direction `column`/`row`, depth badge `X / 10`, Select Parent / Duplicate / Delete).
- [x] Keep `assets/css/frontend-base.css` completely free of editor-only selection/chrome styles.
- [x] Remove `src/canvas/IframeDndSpike.tsx` and `tests/js/IframeDndSpike.test.tsx` once integrated.
- [x] Add unit/component tests for `dropIntent` and `EditorShell` layout interactions; run real-Chrome verification.

---

## 6. Constraints

- Stay strictly within Phase 03. Do **not** build Phase 04's Widget Registry/9 widgets, Phase 05's Style Engine/CSS compiler, Phase 06's REST persistence, or Phase 09's Undo/Redo stack.
- Zero new third-party dependencies.
- Keep `src/canvas/dropIntent.ts` 100% free of React imports.
- Keep all files LF-terminated (`eol=lf`).

---

## 7. Acceptance Criteria

- [x] Users can insert root containers (empty-state button, Left Panel click, or drag), nest containers up to depth `10` (blocked cleanly at `11` with error toast), reorder siblings, reparent between containers, duplicate, and delete via canvas overlay and inspector.
- [x] Hover/selected outlines, floating action pill, empty drop zones, and `#0ea5e9` drop indicators render cleanly inside the iframe only (`frontend-base.css` unaffected).
- [x] Keyboard selection (`Enter`/`Space`, `Escape` to deselect) and Left Panel click-to-insert work cleanly without requiring pointer dragging.
- [x] `npm run typecheck`, `npm run lint:js`, `npm run test:js`, and `npm run build` all pass cleanly.
- [x] Live Chrome check verifies rendering, container insertion/nesting, quick actions, direction toggle, drag-and-drop at `100%` and `88%` scales, and zero JS runtime errors from our app.

---

## 8. Required Tests

### Automated Checks
- [x] `npm run typecheck`
- [x] `npm run lint:js`
- [x] `npm run test:js`
- [x] `npm run build`

### Browser / Runtime Verification
- [x] Standalone Chrome check at `1280×800` verifying: Tablet auto-fit (`768px · 88%`, zero scrollbars), capitalized Status (`Draft`), adding root & nested containers (`1→2→3 / 10`), Row/Column switch, Select Parent, Duplicate/Delete with safe parent fallback, `Escape` deselect → Page Settings, live drag-and-drop at Mobile `100%` and Tablet `88%`, and form-field `id`/`name` issue cleared.
- [ ] LocalWP manual check (combined Phase 01–03 verification when user runs `wp-builder-dev`).

---

## 9. Documentation Updates

- [x] `CHANGELOG.md`
- [x] `tasks/PHASE_03/README.md`

---

## 10. Completion Report

### Summary of Changes
- Implemented pure drop-intent math (`src/canvas/dropIntent.ts`), recursive flexbox `ContainerElement` (`src/canvas/ContainerElement.tsx`) with selection pill and drop indicators, and added `updateElement()` to `src/document/operations.ts` and `src/store/useEditorStore.ts`.
- Wired `@dnd-kit/core` + `ADR-005` bridge (`ScaledIframePointerSensor` with capture-phase click suppressor, `createIframeAwareMeasure`, `nestedPointerWithin`, `IframeScrollSync`, parent drag shield, `<DragOverlay>`) into `EditorShell`, `IframeViewport`, and draggable/clickable `LeftPanel`.
- Added minimal selected-Container controls in `RightPanel` (Label, HTML Tag, Flex Direction `Column`/`Row`, Nesting Depth badge, quick actions).
- Added editor-only node/overlay/indicator CSS to `assets/css/canvas-defaults.css` (and fallback CSS in `IframeViewport.tsx`), leaving `assets/css/frontend-base.css` untouched.
- Removed obsolete `src/canvas/IframeDndSpike.tsx` and `tests/js/IframeDndSpike.test.tsx`.

### Files Created / Modified / Removed
- Created: `tasks/PHASE_03/P03-T02-container-dnd-and-selection.md`, `src/canvas/dropIntent.ts`, `src/canvas/ContainerElement.tsx`, `tests/js/dropIntent.test.ts`.
- Modified: `assets/css/canvas-defaults.css`, `src/document/operations.ts`, `src/store/useEditorStore.ts`, `src/canvas/iframeDndBridge.ts`, `src/canvas/IframeViewport.tsx`, `src/editor/EditorShell.tsx`, `src/editor/LeftPanel.tsx`, `src/editor/RightPanel.tsx`, `src/styles/editor.css`, `tests/js/EditorShell.test.tsx`, `CHANGELOG.md`, `tasks/PHASE_03/README.md`.
- Removed: `src/canvas/IframeDndSpike.tsx`, `tests/js/IframeDndSpike.test.tsx`.

### Tests & Verification Executed
| Check / Command | Status | Notes / Output Summary |
| :--- | :--- | :--- |
| `npm run typecheck` | `Passed` | `tsc --noEmit` exited with code 0 (zero errors). |
| `npm run lint:js` | `Passed` | Zero errors, zero warnings. |
| `npm run test:js` | `Passed` | Jest: `7/7` suites passed, `47/47` tests passed. |
| `npm run build` | `Passed` | Emitted `build/editor.js` (`95.9 KiB`), `build/editor.css` (`10.7 KiB`), `build/editor-rtl.css`, and `build/editor.asset.php`. |
| LF line endings check | `Passed` | `0` CRLF files across all 14 checked files. |
| Standalone Chrome (`1280×800`) | `Passed` | Verified Tablet `768px · 88%` (zero scrollbars), `Status: Draft`, root/nested Container insertion (`1→2→3 / 10`), Row side-by-side layout, Select Parent, Duplicate (`2→3`), Delete (`3→2` + parent fallback), `Escape` deselect, drag-and-drop at Mobile `100%` & Tablet `88%`, and old form-field issue cleared. Temporary server stopped after verification. |
| LocalWP manual check / PHPUnit / PHPCS | `Not Run` | Pending user verification on `wp-builder-dev` with PHP 8.1+ / Composer. |

### Acceptance Criteria Verification
- [x] All automated checks and standalone Chrome scenarios passed.
- [ ] LocalWP manual human-mouse verification (including scaled Desktop drag-and-drop) remains open before closing Phase 03.

### Known Issues, Incomplete Items, or Follow-Up Notes
- At Desktop `53%` scale in Chrome, automated CDP `drag` still hits the same transform offset quirk noted in `P02-T01` (while Mobile `100%` and Tablet `88%` both dropped accurately into exact nested containers). Spot-check normal human mouse dragging at Desktop `53%` in LocalWP.
- Unselected nested container dashed borders are subtle light gray at `53%` Desktop zoom; consider darkening slightly in a later UI polish pass if helpful.
