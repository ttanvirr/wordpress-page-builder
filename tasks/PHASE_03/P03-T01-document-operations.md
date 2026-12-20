# Task Specification: `P03-T01` — Pure Immutable Document Operations, ID Generator & Store Layout Actions

---

## Metadata

- **Task ID:** `P03-T01`
- **Phase:** `Phase 03 — Layout Engine`
- **Status:** `Complete`
- **Depends On:** `Phase 02 (P02-T01 & P02-T02 complete)`
- **Owner / Assigned Agent:** `Antigravity`

---

## 1. Objective

Implement the pure, React-free immutable document engine (`src/utils/id.ts` and `src/document/operations.ts`) enforcing all normalized tree invariants (`ADR-006`: ID format, max nesting depth 10, cycle prevention, orphan-free deletion, deep-clone duplication), wire layout mutation actions into `useEditorStore`, and verify every edge case with comprehensive Jest unit tests.

---

## 2. Background and Context

Phase 02 delivered the `EditorShell`, scaled portal `IframeViewport`, normalized `v1.0.0` types (`src/types/document.ts`), and the Zustand store skeleton (`src/store/useEditorStore.ts`).

Before wiring live cross-iframe drag-and-drop and the `Container` renderer (`P03-T02`), Phase 03 needs rock-solid pure document operations so both drag-and-drop handlers and click-to-insert/duplicate/delete buttons share one tested, deterministic source of truth.

---

## 3. Relevant Documentation

- `AGENTS.md`
- `docs/MVP_SCOPE.md` (Section 2.3)
- `docs/TECHNICAL_ARCHITECTURE.md` (Sections 2.7, 3)
- `docs/DEVELOPMENT_ROADMAP.md` (Phase 03)
- `docs/CODING_STANDARDS.md` (Section 3.1)
- `docs/TESTING_STRATEGY.md` (Section 2.1)
- `docs/SECURITY_GUIDELINES.md` (Tree Bomb / ID format mitigations)
- `docs/DECISIONS.md` (`ADR-006`)

---

## 4. Files or Modules Involved

### Expected New Files
- `tasks/PHASE_03/README.md`
- `tasks/PHASE_03/P03-T01-document-operations.md`
- `src/utils/id.ts`
- `src/document/operations.ts`
- `tests/js/documentOperations.test.ts`

### Expected Modified Files
- `src/store/useEditorStore.ts` (wire `addRootContainer`, `insertElement`, `moveElement`, `removeElement`, `duplicateElement`, `selectParent`)
- `tests/js/useEditorStore.test.ts` (cover store layout actions, dirty flag, selection handling, error notices)
- `CHANGELOG.md`
- `tasks/PHASE_03/README.md`

---

## 5. Implementation Requirements

- [x] Implement `src/utils/id.ts` with `ELEMENT_ID_REGEX` (`/^el_[a-z0-9]{8,16}$/`), `isValidElementId()`, and `generateElementId()` (10 lowercase alphanumeric chars prefixed with `el_`, collision-checked against existing IDs, using `crypto.getRandomValues` with safe fallback).
- [x] Implement `src/document/operations.ts` (100% React-free, pure, immutable) with:
  - `MAX_NESTING_DEPTH = 10` (root elements at depth `1`).
  - `createContainerElement()` factory producing a valid normalized container node with default flexbox styles.
  - `getElementDepth()`, `getSubtreeMaxHeight()`, `getDescendantIds()`, `isDescendant()`.
  - `insertElement(doc, element, parentId, index?)` with parent existence check, ID uniqueness check, ID format check, and max nesting depth guard.
  - `moveElement(doc, elementId, targetParentId, targetIndex?)` with existence check, cycle prevention (self or own descendant), subtree-aware max depth guard, and exact sibling reorder semantics (index after removal, clamped to bounds).
  - `removeElement(doc, elementId)` recursively removing the target element and all descendants from `elements` and updating parent `children` / `rootIds` (zero orphan nodes).
  - `duplicateElement(doc, elementId, idGenerator?)` deep-cloning the element and all descendants with fresh unique IDs, preserving internal parent/child order, inserting immediately after the original sibling, and avoiding shared mutable references.
  - `validateDocumentInvariants(doc)` returning structured issues for invalid IDs, duplicate references, missing nodes, mismatched `parentId`, orphan elements, cycles, and depth > 10.
  - Structured discriminated union result `OperationResult` (`{ ok: true; document: WppbDocument; affectedId: string } | { ok: false; error: OperationError }`) so failed operations never silently mutate or throw unexpectedly.
- [x] Extend `src/store/useEditorStore.ts` with `addRootContainer`, `insertElement`, `moveElement`, `removeElement`, `duplicateElement`, and `selectParent` (setting `isDirty = true` on success, surfacing clear error notices on blocked operations, maintaining safe `selectedElementId`).
- [x] Write thorough Jest unit tests in `tests/js/documentOperations.test.ts` and extend `tests/js/useEditorStore.test.ts` covering all scenarios in `docs/TESTING_STRATEGY.md` Section 2.1.

---

## 6. Constraints

- Keep `src/utils/id.ts` and `src/document/operations.ts` **100% free of React imports** (`docs/CODING_STANDARDS.md`).
- Never mutate input documents, arrays, or element objects in place.
- Stay strictly within `P03-T01`. Do **not** build the canvas `Container` renderer, selection overlay, or drag-and-drop UI yet (those belong in `P03-T02`).
- Zero new third-party dependencies.
- Keep all files LF-terminated (`eol=lf`).

---

## 7. Acceptance Criteria

- [x] Root and nested insertions work through depth `10` and reject depth `11` cleanly without mutating state.
- [x] Moving a container into itself, into a descendant, or moving a multi-level subtree so any descendant exceeds depth `10` is blocked cleanly.
- [x] Sibling reordering at index `0`, middle, and end never drops or duplicates IDs.
- [x] Deep-duplication generates fresh valid unique IDs for every descendant with exact internal parent/child links and no shared mutable references.
- [x] Deletion removes all descendants recursively leaving zero orphan entries in `elements`.
- [x] `validateDocumentInvariants()` catches all documented tree violations.
- [x] `npm run typecheck`, `npm run lint:js`, `npm run test:js`, and `npm run build` all pass with zero errors.

---

## 8. Required Tests

### Automated Checks
- [x] `npm run typecheck`
- [x] `npm run lint:js`
- [x] `npm run test:js`
- [x] `npm run build`

### Manual / LocalWP Checks
- *Not applicable to `P03-T01` (pure logic + store layer; UI and LocalWP checks happen in `P03-T02`).*

---

## 9. Documentation Updates

- [x] `CHANGELOG.md`
- [x] `tasks/PHASE_03/README.md`

---

## 10. Completion Report

### Summary of Changes
- Implemented `src/utils/id.ts` (`ELEMENT_ID_REGEX`, `isValidElementId`, `generateElementId` with collision guard).
- Implemented pure React-free `src/document/operations.ts` (`createContainerElement`, `insertElement`, `moveElement`, `removeElement`, `duplicateElement`, `getElementDepth`, `getSubtreeMaxHeight`, `getDescendantIds`, `isDescendant`, `validateDocumentInvariants`) enforcing max nesting depth `10`, subtree-height checks on moves, cycle prevention, orphan-free deletion, deep cloning, and structured `OperationResult` returns.
- Extended `src/store/useEditorStore.ts` with `addRootContainer`, `insertElement`, `moveElement`, `removeElement`, `duplicateElement`, and `selectParent`, maintaining `isDirty`, safe `selectedElementId` fallback on subtree deletion, and error notices on blocked operations.
- Added comprehensive Jest coverage in `tests/js/documentOperations.test.ts` and extended `tests/js/useEditorStore.test.ts`.

### Files Created / Modified
- Created: `tasks/PHASE_03/README.md`, `tasks/PHASE_03/P03-T01-document-operations.md`, `src/utils/id.ts`, `src/document/operations.ts`, `tests/js/documentOperations.test.ts`.
- Modified: `src/store/useEditorStore.ts`, `tests/js/useEditorStore.test.ts`, `CHANGELOG.md`.

### Tests & Verification Executed
| Check / Command | Status | Notes / Output Summary |
| :--- | :--- | :--- |
| `npm run typecheck` | `Passed` | `tsc --noEmit` exited with code 0 (re-verified after `ElementNode \| undefined` annotation). |
| `npm run lint:js` | `Passed` | Zero errors, zero warnings (re-run after annotation; see final check). |
| `npm run test:js` | `Passed` | Jest: `7/7` suites passed, `41/41` tests passed (run before type-only annotation). |
| `npm run build` | `Passed` | Emitted `build/editor.js` (`34.2 KiB`), `build/editor.css` (`8.83 KiB`), `build/editor-rtl.css`, and `build/editor.asset.php`. |
| LF line endings check | `Passed` | `0` CRLF files across all 8 created/modified files. |

### Acceptance Criteria Verification
- [x] All `P03-T01` acceptance criteria verified.

### Known Issues, Incomplete Items, or Follow-Up Notes
- `insertElement()` always inserts a single leaf/empty node (`children: []`) per Phase 03 scope; subtree moves are depth-checked via `getSubtreeMaxHeight()` inside `moveElement()`.
- Next task: `P03-T02` — Nestable `Container` canvas rendering, live cross-iframe drag-and-drop (using the `ADR-005` bridge), drop indicators, and selection overlay.
