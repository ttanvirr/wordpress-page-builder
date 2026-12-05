# WordPress Page Builder — Task Execution Prompt

> **How to Use:** Copy everything below the horizontal rule, replace `[INSERT TASK ID AND TASK DESCRIPTION HERE]` with the specific task (for example, `P01-T01 — WordPress Plugin Bootstrap, PSR-4 Autoloading, and Build/Lint Tooling Setup`), and paste it into a fresh AI coding agent session.

---

# WordPress Page Builder — Task Execution Instructions

You are continuing development of an existing WordPress visual page-builder project.

Before doing anything, follow these instructions.

## 1. Understand the Project

Read these core repository files first:

- `AGENTS.md`
- `README.md`
- `docs/MVP_SCOPE.md`
- `docs/TECHNICAL_ARCHITECTURE.md`
- `docs/DEVELOPMENT_ROADMAP.md`
- `docs/CODING_STANDARDS.md`
- `docs/DECISIONS.md`

Also read the task-relevant specialist documents before making changes:

- `docs/SECURITY_GUIDELINES.md` *(mandatory for any PHP, REST, persistence, sanitization, styling, widget, or rendering task)*
- `docs/TESTING_STRATEGY.md` *(mandatory for test design, parity fixtures, and LocalWP verification)*
- `docs/UI_UX_GUIDELINES.md` *(mandatory for any editor shell, canvas, inspector, or widget UI task)*
- `docs/COPYRIGHT_AND_LICENSING.md` *(mandatory before adding any third-party dependency, icon, font, or asset)*
- `docs/PRODUCT_VISION.md` *(for product alignment when needed)*

Inspect the actual files in the codebase (and `git status` if a Git repository is initialized).

Do not assume that previous agents implemented everything correctly. Verify existing files, configs, and test results yourself.

## 2. Identify the Current Task

The task assigned to you is:

**[INSERT TASK ID AND TASK DESCRIPTION HERE]**

Read its corresponding task document in `tasks/PHASE_XX/` (for example, `tasks/PHASE_01/P01-T01-plugin-bootstrap.md`).

If no task document exists yet, create one using `tasks/TASK_TEMPLATE.md` before writing code.

Do not invent additional requirements or pull in out-of-scope features from `docs/MVP_SCOPE.md`.

## 3. Understand Before Implementing

Before writing code:

1. Identify the task's prerequisites and dependencies.
2. Inspect related existing files.
3. Understand how this task fits into the existing architecture.
4. Identify potential conflicts, edge cases, or security risks.
5. Verify the task belongs to the current development phase.
6. Outline your focused implementation plan.

If the task conflicts with an Accepted ADR in `docs/DECISIONS.md`, conflicts with `docs/TECHNICAL_ARCHITECTURE.md`, or requires an important undocumented decision, stop and explain the issue with options before proceeding.

## 4. Implementation Rules

- Implement **only** the assigned task.
- Follow all 20 rules and constraints in `AGENTS.md`.
- Preserve existing working functionality.
- Avoid unnecessary refactoring outside this task's scope.
- Avoid unnecessary dependencies; any justified new package or asset must be GPLv2+ compatible and recorded in `docs/COPYRIGHT_AND_LICENSING.md`.
- Follow the established naming conventions (`WPPB\`, `WPPB_`, `wppb_`, `_wppb_*`, `wppb/v1`, `wppb-`, `wppb-editor-`, `wp-page-builder`).
- Write modular, readable, maintainable code.
- Maintain compatibility with documented platform targets (PHP 8.1+, WordPress 6.5+, Node 20 LTS+ for dev tooling).
- Apply strict WordPress security practices (capability checks, nonce verification, input validation/sanitization, output escaping, `wp_slash()` before `update_post_meta()`, CSS allowlisting, and treating saved JSON as untrusted on render).
- Scope all frontend CSS strictly under `.wppb-document` / `.wppb-doc-{post_id}` and never load React or editor JavaScript on the public frontend.
- Never copy proprietary code, icons, assets, schemas, or distinctive designs from Elementor or any other page builder.

Do not skip tests to finish faster.

## 5. Testing and Verification

After implementation:

1. Run all relevant automated tests (PHPUnit, Jest via `wp-scripts test-unit-js`, parity fixtures as applicable).
2. Run linting, typechecking, and formatting checks where configured (`phpcs`, `tsc --noEmit`, ESLint).
3. Run the production build (`npm run build`) where applicable.
4. Test WordPress integration on LocalWP when the task touches WordPress runtime, REST API, editor UI, or frontend output.
5. Verify existing functionality has not regressed.
6. Explicitly report any test or LocalWP check that could not be executed and why.

Never claim that a test passed or a feature works without actually running and observing the verification.

## 6. Documentation and Progress

Update relevant documentation as part of the task:

- The task document in `tasks/PHASE_XX/` (fill out Section 10 Completion Report truthfully).
- `tasks/PHASE_XX/README.md` (update task status within the phase).
- `CHANGELOG.md` (for meaningful user-visible or milestone changes).
- `docs/DECISIONS.md` (for finalized or updated architectural decisions).
- `docs/COPYRIGHT_AND_LICENSING.md` (if any dependency or third-party asset was added or updated).
- `README.md` (if setup, build scripts, or LocalWP installation steps changed).
- `docs/DEVELOPMENT_ROADMAP.md` (only for accurate phase progress).

Do not mark an entire phase as completed when only one task is complete.

## 7. Final Report

When finished, provide a concise, honest completion report covering:

- Task ID and objective.
- Summary of what was implemented.
- Files created.
- Files modified.
- Important technical decisions (if any).
- Tests, linters, and builds executed with their actual results.
- Known issues, limitations, or incomplete work.
- Manual LocalWP verification steps (if required or not executed in this environment).
- Suggested next task based on `docs/DEVELOPMENT_ROADMAP.md`.

Stop after completing the assigned task.

Wait for explicit user approval before starting another task.
