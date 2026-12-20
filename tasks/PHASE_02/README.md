# Phase 02 — Editor Shell

- **Phase Status:** Implementation Complete *(Pending LocalWP & PHP/Composer Verification)*
- **Depends On:** Phase 01 (Plugin Foundation — implementation complete; user approved starting Phase 02 while keeping Phase 01 PHP/LocalWP checks open)

---

## 1. Phase Objective

Validate cross-iframe drag-and-drop with `@dnd-kit/core` (`ADR-005`), then build the visual editor workspace layout (`EditorShell`), design tokens (`src/styles/tokens.css`), Zustand store skeleton, top toolbar, collapsible left widget panel, collapsible right contextual inspector shell, and isolated scaled same-origin iframe canvas (`IframeViewport`).

---

## 2. Phase 02 Tasks

| Task ID | Title | Status | Spec |
| :--- | :--- | :--- | :--- |
| `P02-T01` | Cross-Iframe Drag-and-Drop Technical Spike (`ADR-005`) | Complete | [P02-T01-adr-005-iframe-dnd-spike.md](P02-T01-adr-005-iframe-dnd-spike.md) |
| `P02-T02` | Design Tokens, Zustand Store Skeleton, `EditorShell` Layout & `IframeViewport` | Complete | [P02-T02-editor-shell-and-viewport.md](P02-T02-editor-shell-and-viewport.md) |

---

## 3. Phase 02 Exit Criteria

- [x] `ADR-005` cross-iframe drag feasibility is validated and recorded as Accepted in `docs/DECISIONS.md`.
- [x] Editor renders cleanly at `1280px+` desktop screens without horizontal scrollbars, WP Admin chrome leaks, or Desktop mode accidentally triggering `<= 1024px` media queries. *(Verified in standalone Chrome at `1280×800`; LocalWP visual check pending.)*
- [x] Switching Desktop/Tablet/Mobile resizes the canvas viewport smoothly and collapsing panels updates Desktop auto-fit scale. *(Verified in Chrome: `53%` → `73%` → `96%`, Tablet auto-fit added after check.)*
- [x] Styles inside the iframe do not leak into the editor shell, and editor styles do not leak into the iframe.
- [x] Component tests cover `EditorShell` rendering, panel toggles, and viewport state changes.
