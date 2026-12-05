# Task Specification: `<TASK_ID>` — `<Concise Task Title>`

> **Instructions for Creating & Executing Tasks**
> - Store task files under `tasks/PHASE_XX/<TASK_ID>-<short-slug>.md` (e.g., `tasks/PHASE_01/P01-T01-plugin-bootstrap.md`).
> - Keep each task small, independent, and focused on a single cohesive feature or technical slice.
> - Do **not** bundle unrelated features or future-phase work into one task.
> - Read `AGENTS.md` and every document listed under **Relevant Documentation** before editing any files.

---

## Metadata

- **Task ID:** `PXX-TXX` *(e.g., `P01-T01`)*
- **Phase:** `Phase XX — <Phase Name>`
- **Status:** `Not Started | In Progress | Blocked | Complete`
- **Depends On:** `<Prerequisite Task IDs or "None">`
- **Owner / Assigned Agent:** `<Name / Session>`

---

## 1. Objective

*One to three clear sentences describing the exact outcome this task must achieve.*

---

## 2. Background and Context

*Explain why this task exists, how it fits into the current phase, and any relevant state of the codebase or prior tasks.*

---

## 3. Relevant Documentation

*List exact repository files the implementing agent must read before starting:*

- `AGENTS.md`
- `docs/TECHNICAL_ARCHITECTURE.md` *(specify relevant sections)*
- `docs/CODING_STANDARDS.md`
- `docs/SECURITY_GUIDELINES.md`
- `docs/DECISIONS.md`
- *(Add phase-specific docs such as `docs/UI_UX_GUIDELINES.md` or `docs/TESTING_STRATEGY.md`)*

---

## 4. Files or Modules Involved

*Explicitly list files expected to be created, modified, or inspected.*

### Expected New Files
- `path/to/new-file`

### Expected Modified Files
- `path/to/existing-file`

### Reference-Only Files (Do Not Modify Unless Necessary)
- `path/to/reference-file`

---

## 5. Implementation Requirements

*Concrete, verifiable engineering requirements written as an actionable checklist:*

- [ ] Requirement 1
- [ ] Requirement 2
- [ ] Requirement 3

---

## 6. Constraints

*Explicit guardrails for this task:*

- Stay strictly within Phase `XX` and `docs/MVP_SCOPE.md`.
- Do not modify unrelated files or refactor working code outside this task's scope.
- Do not introduce new third-party dependencies without updating `docs/COPYRIGHT_AND_LICENSING.md` and confirming license compatibility.
- Follow all WordPress security requirements (`docs/SECURITY_GUIDELINES.md`): capability checks, nonce verification, input sanitization, output escaping, and scoped CSS.
- *(Add any task-specific constraints here.)*

---

## 7. Acceptance Criteria

*Observable conditions that must all be true before this task can be marked Complete:*

- [ ] Criterion 1
- [ ] Criterion 2
- [ ] Criterion 3
- [ ] Zero PHPCS errors, zero TypeScript/ESLint errors, and clean build output (where applicable).

---

## 8. Required Tests

*Specify every automated test and manual LocalWP verification check required for this task:*

### Automated Checks
- [ ] Linting / Static Analysis: `<exact command, e.g., composer phpcs / npm run lint / npx tsc --noEmit>`
- [ ] Unit / Component Tests: `<exact command and specific new test cases required>`
- [ ] Build Verification: `<exact command, e.g., npm run build>`

### Manual / LocalWP Checks *(if applicable)*
- [ ] `<Exact manual scenario to test in LocalWP with WP_DEBUG enabled>`

---

## 9. Documentation Updates

*Check all documentation that must be updated as part of this task (or mark N/A):*

- [ ] `CHANGELOG.md` *(if user-visible or milestone change)*
- [ ] `docs/DECISIONS.md` *(if any architectural choice was finalized or changed)*
- [ ] `docs/COPYRIGHT_AND_LICENSING.md` *(if any dependency or asset was added)*
- [ ] `README.md` *(if setup, scripts, or LocalWP steps changed)*
- [ ] `tasks/PHASE_XX/README.md` *(mark task status)*

---

## 10. Completion Report

> **Honesty Requirement (`AGENTS.md` Rules 19 & 20):** Fill this section out **only** after implementation and testing. Report real command outcomes truthfully. Never claim a test passed without running it.

### Summary of Changes
- *Concise summary of what was implemented.*

### Files Created / Modified
- `path/to/file` — *brief description*

### Tests & Verification Executed
| Check / Command | Status (`Passed` / `Failed` / `Not Run`) | Notes / Output Summary |
| :--- | :--- | :--- |
| `<command or manual check>` | `<status>` | `<concise result or reason if not run>` |

### Acceptance Criteria Verification
- [ ] All acceptance criteria verified.

### Known Issues, Incomplete Items, or Follow-Up Notes
- *List honestly, or write "None" if fully clean.*
