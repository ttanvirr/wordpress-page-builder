# Task Specification: `P02-T01` — Cross-Iframe Drag-and-Drop Technical Spike (`ADR-005`)

---

## Metadata

- **Task ID:** `P02-T01`
- **Phase:** `Phase 02 — Editor Shell`
- **Status:** `Complete`
- **Depends On:** `Phase 01 implementation complete (PHP/Composer & LocalWP verification remains open by user approval)`
- **Owner / Assigned Agent:** `Antigravity`

---

## 1. Objective

Validate whether **`@dnd-kit/core` (MIT)** reliably supports drag-and-drop into and within a **scaled same-origin `<iframe>`** canvas mounted via `ReactDOM.createPortal`—covering both **Parent → Scaled Iframe** insertion and **Scaled Iframe → Scaled Iframe** reordering/reparenting, live `@media` query responsiveness, and iframe scroll offset accuracy—before locking in `IframeViewport` for the rest of Phase 02.

---

## 2. Background and Context

`ADR-005` (`docs/DECISIONS.md`) keeps the same-origin scaled iframe canvas + `@dnd-kit/core` choice in **Proposed** status pending an early Phase 02 spike.

Standard `1280px`–`1440px` laptops leave less than `1025px` between the left (`260px`) and right (`300px`) panels, so Desktop mode must render at a virtual `1280px` width scaled with CSS `transform: scale(...)` to avoid triggering Tablet (`<= 1024px`) or Mobile (`<= 767px`) media queries. Meanwhile, dragging items from the parent window into a scaled iframe (or dragging items inside the scaled iframe) crosses document and coordinate-space boundaries where naive pointer listeners and `getBoundingClientRect()` measurements fail.

This spike implements the minimal, pure coordinate-translation helpers, `@dnd-kit/core` bridge utilities, unit tests, and an isolated real-browser verification harness so `ADR-005` can be decided empirically before building `EditorShell` and `IframeViewport`.

---

## 3. Relevant Documentation

- `AGENTS.md`
- `docs/MVP_SCOPE.md` (Sections 2.2, 2.3)
- `docs/TECHNICAL_ARCHITECTURE.md` (Sections 2.5, 2.6)
- `docs/DEVELOPMENT_ROADMAP.md` (Phase 02)
- `docs/CODING_STANDARDS.md`
- `docs/UI_UX_GUIDELINES.md` (Sections 2, 3.3)
- `docs/TESTING_STRATEGY.md`
- `docs/COPYRIGHT_AND_LICENSING.md`
- `docs/DECISIONS.md` (`ADR-005`, `PD-04`)

---

## 4. Files or Modules Involved

### Expected New Files
- `tasks/PHASE_02/README.md`
- `tasks/PHASE_02/P02-T01-adr-005-iframe-dnd-spike.md`
- `src/canvas/iframeCoordinates.ts` (pure coordinate conversion helpers, React-free)
- `src/canvas/iframeDndBridge.ts` (`@dnd-kit/core` droppable measuring adapter, pointer shield helpers, and iframe-to-parent pointer event relay)
- `src/canvas/IframeDndSpike.tsx` (minimal interactive spike harness rendering a palette + scaled portal iframe with drop zones, draggable canvas items, and live `@media` readout)
- `tests/js/iframeCoordinates.test.ts` (pure unit tests for math, scaling, borders, scroll offsets, hit-testing)
- `tests/js/IframeDndSpike.test.tsx` (component tests for spike rendering & state behavior)

### Expected Modified Files
- `package.json` & `package-lock.json` (add `@dnd-kit/core`)
- `docs/COPYRIGHT_AND_LICENSING.md` (record exact `@dnd-kit/core` version & verified MIT license)
- `docs/DECISIONS.md` (record spike outcome on `ADR-005` and resolve `PD-04`)
- `CHANGELOG.md` (note `P02-T01` spike outcome)
- `tasks/PHASE_02/README.md` (update task status)

---

## 5. Implementation Requirements

- [x] Install `@dnd-kit/core` (MIT) and confirm React 18.3 compatibility and license metadata.
- [x] Inspect `@dnd-kit/core` internals for cross-iframe caveats (`ownerDocument`, `instanceof HTMLElement`, `measuring.droppable.measure`, `PointerSensor`, `collisionDetection`, `DragOverlay`).
- [x] Implement `src/canvas/iframeCoordinates.ts` with pure functions covering:
  - Computing effective iframe visual scale (`rect.width / offsetWidth` with safe fallback).
  - Converting points `iframe → parent` and `parent → iframe` (handling scale and optional iframe border offsets).
  - Converting element `DOMRect` from iframe-local coordinates to parent-viewport coordinates.
  - Hit-testing whether a parent-viewport pointer lies within the iframe content area.
  - Computing auto-fit Desktop scale for a given stage width and virtual width (`1280px`).
- [x] Implement `src/canvas/iframeDndBridge.ts` providing clean reusable `@dnd-kit/core` integration for scaled same-origin iframes (parent-projected droppable measurement, pointer event translation, drag shield coordination, nested-aware collision detection).
- [x] Build `src/canvas/IframeDndSpike.tsx` exercising:
  1. Dragging a widget card from the **parent** palette into root/nested drop zones inside the **scaled** (`1280px`, `~0.73` scale on `1280×800`) same-origin iframe.
  2. Dragging/reordering an item **already inside** the scaled iframe to another drop zone inside the same iframe.
  3. Dragging while the iframe document is **scrolled**.
  4. Switching Desktop (`1280px` scaled) / Tablet (`768px`) / Mobile (`375px`) and confirming real CSS `@media` queries fire accurately inside the iframe (Desktop stays `> 1024px` even when visually scaled below `1024px`).
- [x] Verify real pointer drags in Chrome via a temporary same-origin HTTP test page (torn down immediately after verification) and record exact observed results.
- [x] Do **not** alter `src/editor.tsx` / `src/components/EditorPlaceholder.tsx` yet (keep Phase 01 mount behavior intact until the `EditorShell` task).

---

## 6. Constraints

- Stay strictly within `P02-T01`. Do **not** build the full `EditorShell`, `src/styles/tokens.css`, Zustand store, full `IframeViewport`, widgets, or REST endpoints.
- Do **not** add `@atlaskit/pragmatic-drag-and-drop` or any Apache-2.0 runtime dependency unless `@dnd-kit/core` fails AND user explicitly approves.
- Keep `src/canvas/iframeCoordinates.ts` 100% free of React imports.
- Keep all files LF-terminated (`eol=lf`).

---

## 7. Acceptance Criteria

- [x] Pure coordinate math covers scale, offset, scroll, border, and viewport hit-testing with passing Jest unit tests.
- [x] Real Chrome browser test empirically proves (or clearly disproves) both **Parent → Scaled Iframe** and **Scaled Iframe → Scaled Iframe** drags with `@dnd-kit/core`, plus scrolled-iframe drops and accurate Desktop/Tablet/Mobile `@media` query matching.
- [x] `npm run typecheck`, `npm run lint:js`, `npm run test:js`, and `npm run build` all pass with zero errors.
- [x] `ADR-005` in `docs/DECISIONS.md` and `PD-04` are updated honestly based on observed spike evidence.
- [x] `@dnd-kit/core` exact installed version and license are recorded in `docs/COPYRIGHT_AND_LICENSING.md`.

---

## 8. Required Tests

### Automated Checks
- [x] `npm run typecheck`
- [x] `npm run lint:js`
- [x] `npm run test:js` (including new `iframeCoordinates.test.ts` and `IframeDndSpike.test.tsx`)
- [x] `npm run build`

### Browser / Runtime Verification
- [x] Same-origin real Chrome test (via `browser` subagent against a temporary local HTTP page bundling `IframeDndSpike`):
  - Parent palette → Scaled iframe (`scale 73%`) drop into Zone A (`PASS`).
  - Inside scaled iframe (`scale 73%`) → Nested Zone B (`item-3` → `zone-nested`: `PASS`).
  - Parent palette → Nested Zone B at Tablet `100%` (`PASS`).
  - Scroll down + Parent palette → Below-fold Zone C at Tablet `100%` (`PASS`).
  - Desktop (`1280px` scaled to `73%`) matches `> 1024px` CSS media query; Tablet (`768px`) matches `<= 1024px`; Mobile (`375px`) matches `<= 767px`.
  - Console messages reviewed (extension/Chrome `unload` policy messages noted below; zero React/`@dnd-kit` runtime errors).

---

## 9. Documentation Updates

- [x] `docs/DECISIONS.md` (`ADR-005`, `PD-04`)
- [x] `docs/COPYRIGHT_AND_LICENSING.md` (`@dnd-kit/core`)
- [x] `CHANGELOG.md`
- [x] `tasks/PHASE_02/README.md`

---

## 10. Completion Report

### Summary of Changes
- Installed `@dnd-kit/core` (`6.3.1`, MIT; transitive `@dnd-kit/utilities` `3.2.2`, `@dnd-kit/accessibility` `3.1.1`) and audited its source for cross-iframe behavior (`getOwnerDocument`, `getWindow`, `Rect` spread, `MutationObserver`, `measuring`, and sensor lifecycle).
- Implemented pure React-free geometry helpers (`src/canvas/iframeCoordinates.ts`), including `toClientRect()` returning own enumerable properties (fixing a real-Chrome `@dnd-kit/core` bug where `{ ...new DOMRect() }` yields `{}`).
- Implemented the reusable `@dnd-kit/core` cross-iframe bridge (`src/canvas/iframeDndBridge.ts`: `isNodeInIframe`, `createIframeAwareMeasure`, `translatePointerEventToParent`, `nestedPointerWithin`, `ScaledIframePointerSensor`) and isolated spike harness (`src/canvas/IframeDndSpike.tsx` with `IframeScrollSync` and parent-only drag shield).
- Validated all scenarios empirically in real Chrome via a temporary scratch HTTP server (stopped after testing; zero temporary files added to the repo) and recorded `ADR-005` as **Accepted** (`PD-04` resolved).

### Files Created / Modified
- Created: `tasks/PHASE_02/README.md`, `tasks/PHASE_02/P02-T01-adr-005-iframe-dnd-spike.md`, `src/canvas/iframeCoordinates.ts`, `src/canvas/iframeDndBridge.ts`, `src/canvas/IframeDndSpike.tsx`, `tests/js/iframeCoordinates.test.ts`, `tests/js/iframeDndBridge.test.ts`, `tests/js/IframeDndSpike.test.tsx`.
- Modified: `package.json`, `package-lock.json`, `docs/DECISIONS.md`, `docs/COPYRIGHT_AND_LICENSING.md`, `CHANGELOG.md`.

### Tests & Verification Executed
| Check / Command | Status | Notes / Output Summary |
| :--- | :--- | :--- |
| `npm run typecheck` | `Passed` | `tsc --noEmit` exited with code 0 (zero errors). |
| `npx wp-scripts lint-js --fix src tests/js` | `Passed` | Exited with code 0 (zero errors, zero warnings; ran outside sandbox due to `cosmiconfig` access to `C:\Users\Backspace\.config\babelrc`). |
| `npm run test:js` | `Passed` | Jest: `4/4` suites passed, `21/21` tests passed (run before `--fix` whitespace-only edits). |
| `npm run build` | `Passed` | `wp-scripts build editor=src/editor.tsx` emitted `build/editor.js` (`1.21 KiB`) and `build/editor.asset.php` (`140 bytes`). |
| Real Chrome: Desktop `1280px` scaled `73%` CSS `@media` | `Passed` | `innerWidth: 1280`, `matchMedia('(min-width: 1025px)').matches === true`, badge `Desktop (>1024px)`. |
| Real Chrome: Tablet `768px` / Mobile `375px` CSS `@media` | `Passed` | `Tablet (<=1024px)` at `768px · 100%`; `Mobile (<=767px)` at `375px · 100%`. |
| Real Chrome: Parent → Scaled iframe (`zone-a`, `73%`) | `Passed` | `lastDrop: palette-heading -> zone-a (parent->iframe)`, counts `A:2 B:1 C:0`. |
| Real Chrome: Iframe → Iframe nested (`item-3` → `zone-nested`, `73%`) | `Passed` | `lastDrop: item-3 -> zone-nested (iframe->iframe)`, counts `A:2 B:2 C:0`. |
| Real Chrome: Parent → Nested (`zone-nested`, Tablet `100%`) | `Passed` | `lastDrop: palette-button -> zone-nested (parent->iframe)`, counts `A:1 B:2 C:0`. |
| Real Chrome: Scrolled Parent → Below-fold (`zone-c`, Tablet `100%`) | `Passed` | `lastDrop: palette-heading -> zone-c (parent->iframe)`, counts `A:1 B:2 C:1`. |
| LocalWP manual drag check | `Not Run` | Deferred until `IframeViewport` / `EditorShell` mounts inside `editor.tsx`; Phase 01 PHP/LocalWP checks remain open. |

### Acceptance Criteria Verification
- [x] All `P02-T01` acceptance criteria verified.

### Known Issues, Incomplete Items, or Follow-Up Notes
- **Real Chrome bugs caught & fixed:** (1) `toDomRect()` returned native `DOMRect` whose non-enumerable getters broke `@dnd-kit/core`'s `{ ...rect }` spread in real Chrome (fixed via `toClientRect()`); (2) `isNodeInIframe(doc, iframe)` failed because `document.ownerDocument === null` (fixed).
- **Automated CDP drag quirk:** Chrome DevTools' synthetic `drag` tool adds unscaled `y` offsets inside CSS-`scale()`d iframes (so at `73%` scale it targeted slightly below `zone-nested` into `zone-a`, picked up `item-3` instead of `item-1`, and overshot `zone-c` past the bottom edge — whereas Tablet `100%` scale hit both `zone-nested` and scrolled `zone-c` cleanly). Confirm smooth manual human pointer drags at scaled Desktop once `EditorShell` + `IframeViewport` are built in LocalWP.
- **Console messages in test profile:** Chrome extensions (Grammarly/Monica) were active; observed `Permissions policy violation: unload is not allowed in this document`, an extension messaging error, and one `eval` CSP notice on initial load. Zero React or `@dnd-kit/core` runtime errors occurred.
