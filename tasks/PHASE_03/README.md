# Phase 03 — Layout Engine

- **Phase Status:** Implementation Complete *(Pending LocalWP Manual Verification)*
- **Depends On:** Phase 02 — Editor Shell (implementation complete; user approved proceeding)

---

## 1. Phase Objective

Implement the pure immutable normalized document operations (`src/document/operations.ts`), nestable flexbox `Container` element rendering, cross-iframe drag-and-drop insertion/reordering/reparenting (using the `ADR-005` validated bridge), and the canvas selection overlay.

---

## 2. Phase 03 Tasks

| Task ID | Title | Status | Spec |
| :--- | :--- | :--- | :--- |
| `P03-T01` | Pure Immutable Document Operations, ID Generator & Store Layout Actions | Complete | [P03-T01-document-operations.md](P03-T01-document-operations.md) |
| `P03-T02` | Nestable `Container` Rendering, Live Cross-Iframe DnD & Selection Overlay | Complete | [P03-T02-container-dnd-and-selection.md](P03-T02-container-dnd-and-selection.md) |

---

## 3. Phase 03 Exit Criteria

- [x] Users can add root containers, nest containers inside containers (blocked cleanly beyond depth 10), reorder elements, and drag elements between containers without state corruption. *(Automated tests + standalone Chrome verified; LocalWP human-mouse check pending.)*
- [x] Document tree invariants (no cycles, valid `parentId` references, no orphan IDs) are enforced and covered by unit tests.
- [ ] Keyboard-accessible selection and clear drop targets verified manually in LocalWP. *(Verified in standalone Chrome; LocalWP check pending.)*
