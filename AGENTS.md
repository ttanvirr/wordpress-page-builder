# AGENTS.md — AI Coding Agent & Contributor Instructions

> **Status:** Phase 01 (Plugin Foundation) implementation complete (`P01-T01` and `P01-T02` done; pending PHP/Composer & LocalWP verification and user approval before Phase 02).
> Do **not** begin subsequent tasks or phases unless explicitly assigned by the user.

This document is the authoritative operating manual for every AI coding agent and developer working in this repository.

---

## 1. Mandatory Startup Checklist

Before making **any** plan, edit, or command execution on an assigned task, complete these steps in order:

1. Read this file (`AGENTS.md`) completely.
2. Read the task specification assigned by the user (see `tasks/TASK_TEMPLATE.md` for format).
3. Read the relevant planning documents:
   - Always check `docs/DEVELOPMENT_ROADMAP.md` and `docs/DECISIONS.md` for current phase status and locked architectural decisions.
   - Read `docs/MVP_SCOPE.md` to verify feature boundaries before writing code.
   - Read `docs/TECHNICAL_ARCHITECTURE.md` for module boundaries, data contracts, and WordPress integration design.
   - Read `docs/CODING_STANDARDS.md` and `docs/SECURITY_GUIDELINES.md` before writing PHP, TypeScript, React, or CSS.
   - Read `docs/UI_UX_GUIDELINES.md` before building or modifying editor UI or widget styles.
   - Read `docs/TESTING_STRATEGY.md` to know which automated and LocalWP manual tests are required.
   - Read `docs/COPYRIGHT_AND_LICENSING.md` before adding any third-party package, font, icon, or asset.
4. Inspect the actual files currently in the repository. **Never** rely solely on documentation or prior conversation summaries to assume what code exists or works.

---

## 2. Core Agent Development Rules

Every agent working in this repository **must** follow these 20 rules without exception:

1. **Read `AGENTS.md` before starting any task.**
2. **Read the relevant product and architecture documents** before proposing or writing code.
3. **Check the current development roadmap and task status** in `docs/DEVELOPMENT_ROADMAP.md` and `tasks/`.
4. **Inspect the existing codebase before making modifications.**
5. **Never assume a previous agent completed something correctly.** Verify file contents, build state, and test results yourself.
6. **Do not rewrite working code without a clear reason** tied directly to the assigned task.
7. **Do not introduce unnecessary dependencies.** Every new npm or Composer dependency must be justified and recorded in `docs/COPYRIGHT_AND_LICENSING.md`.
8. **Do not make unrelated changes.** Keep diffs focused strictly on the assigned task.
9. **Follow the existing naming conventions and architecture** defined in `docs/TECHNICAL_ARCHITECTURE.md` and `docs/CODING_STANDARDS.md`.
10. **Keep functions, classes, and modules focused** with clear single responsibilities.
11. **Write maintainable, readable, well-structured code** rather than clever one-liners or premature abstractions.
12. **Follow WordPress coding and security best practices** (WordPress Coding Standards, official WordPress APIs).
13. **Sanitize and validate input, check authorization, verify nonces where applicable, and escape output** on every trust boundary. Treat saved page JSON as untrusted input during rendering.
14. **Avoid global CSS selectors that can conflict with themes or other plugins.** Scope all frontend styles under `.wppb-document` and element-specific selectors.
15. **Avoid unnecessary frontend JavaScript.** The public frontend must render via PHP without loading React or the editor application.
16. **Do not silently change documented architectural decisions.**
17. **Update documentation when implementation decisions change** (especially `docs/DECISIONS.md`, `docs/TECHNICAL_ARCHITECTURE.md`, and `CHANGELOG.md`).
18. **Run appropriate tests after modifications** (unit, integration, lint, static analysis, build, and LocalWP checks as applicable).
19. **Never claim a test passed without actually running it.** If a test could not be run (for example, LocalWP manual browser verification), explicitly state that it was not run and why.
20. **Report incomplete work, known bugs, and limitations honestly.**

---

## 3. Strict Scope & Phase Gate Rule

- **Only work on the phase or task explicitly assigned by the user.**
- **Do not independently continue into subsequent phases** once a task or phase is complete.
- **Do not implement out-of-scope features** listed under "Explicitly Out of Scope" in `docs/MVP_SCOPE.md`.
- **Architecture Change Protocol:** If executing a task reveals that a documented architectural decision (`docs/DECISIONS.md` or `docs/TECHNICAL_ARCHITECTURE.md`) is flawed or blocked:
  1. Stop before making a large unilateral pivot.
  2. Explain the exact technical issue, constraints, and trade-offs.
  3. Propose an updated decision (ADR) and wait for approval before implementing the divergence.

---

## 4. Originality & Intellectual Property Guardrails

This is an **original, independently engineered** WordPress visual page builder. Agents must **never**:

- Copy, port, adapt, or derive source code from Elementor, Elementor Pro, or any other proprietary/third-party page builder.
- Reproduce proprietary icons, illustrations, templates, CSS class hierarchies, JSON schemas, or distinctive visual UI layouts from other page builders.
- Include reverse-engineered logic or third-party assets without verified compatible licenses.
- Commit unattributed third-party assets or GPL-incompatible dependencies.

See `docs/COPYRIGHT_AND_LICENSING.md` for full rules and the dependency ledger.

---

## 5. Provisional Technical Conventions

Final commercial branding is pending trademark clearance (`ADR-001` in `docs/DECISIONS.md`). Until renamed prior to public release, all code and docs **must** use these consistent provisional identifiers:

| Identifier Type | Provisional Value | Example |
| :--- | :--- | :--- |
| Working Product Name | WP Page Builder | UI labels, docs |
| Plugin Slug / Text Domain | `wp-page-builder` | `wp-content/plugins/wp-page-builder/`, `__( 'Save', 'wp-page-builder' )` |
| PHP Root Namespace | `WPPB\` | `WPPB\Renderer\DocumentRenderer` |
| PHP Constant Prefix | `WPPB_` | `WPPB_VERSION`, `WPPB_PLUGIN_DIR` |
| WordPress Hook Prefix | `wppb_` | `wppb_register_widgets`, `wppb_compiled_css` |
| Post Meta Keys | `_wppb_*` | `_wppb_document`, `_wppb_enabled`, `_wppb_schema_version`, `_wppb_compiled_css` |
| REST API Namespace | `wppb/v1` | `/wp-json/wppb/v1/documents/{post_id}` |
| Frontend CSS Prefix | `wppb-` | `.wppb-document`, `.wppb-el-{id}`, `.wppb-widget-heading` |
| Editor UI CSS Prefix | `wppb-editor-` | `.wppb-editor-shell`, `.wppb-editor-toolbar` |
| Editor Entry Action | `wppb_edit` | `wp-admin/admin.php?action=wppb_edit&post={id}` |

---

## 6. Repository Map

```text
wordpress-page-builder/
├── AGENTS.md                        # You are here — operating rules for agents & contributors
├── README.md                        # Project overview, LocalWP setup, repo layout
├── CHANGELOG.md                     # Release and milestone history
├── .gitignore                       # Ignored build artifacts, dependencies, local env files
├── docs/
│   ├── PRODUCT_VISION.md            # Long-term product identity, users, principles
│   ├── MVP_SCOPE.md                 # Strict MVP inclusions and explicit exclusions
│   ├── TECHNICAL_ARCHITECTURE.md    # System design, data schema, modules, trade-offs
│   ├── DEVELOPMENT_ROADMAP.md       # Phases 00–10, dependencies, deliverables, exit gates
│   ├── CODING_STANDARDS.md          # PHP, TypeScript/React, CSS, and Git conventions
│   ├── UI_UX_GUIDELINES.md          # Original design system, layout, accessibility, UX rules
│   ├── TESTING_STRATEGY.md          # Unit, integration, E2E, security, and LocalWP testing
│   ├── SECURITY_GUIDELINES.md       # Threat model, auth, sanitization, escaping, CSS safety
│   ├── COPYRIGHT_AND_LICENSING.md   # Originality rules, license posture, third-party ledger
│   └── DECISIONS.md                 # Architecture Decision Records (ADRs) & pending choices
└── tasks/
    ├── TASK_TEMPLATE.md             # Standard format for all implementation tasks
    ├── TASK_EXECUTION_PROMPT.md     # Reusable prompt for starting new agent task sessions
    └── PHASE_00/
        └── README.md                # Phase 00 planning deliverables & completion checklist
```

*(Plugin source directories such as `includes/`, `src/`, `build/`, and `tests/` will be created starting in Phase 01.)*

---

## 7. Task Execution Workflow

All implementation work happens in small, independently testable tasks using `tasks/TASK_TEMPLATE.md`:

1. **Confirm Assignment:** Verify the exact Task ID and Phase assigned by the user.
2. **Review Context:** Read the linked documents and inspect existing files touched by the task.
3. **Implement Within Boundaries:** Only create or edit files required by the task. Do not bundle unrelated refactors or future-phase features.
4. **Verify Thoroughly:**
   - Run PHP linting / static analysis / unit tests once configured (Phase 01+).
   - Run TypeScript typechecking, ESLint, unit tests, and production build once configured (Phase 01+).
   - Verify LocalWP behavior when the task affects WordPress runtime, REST API, editor UI, or frontend rendering.
5. **Update Documentation:** Record any changed assumptions, new dependencies, or completed task status. Update `CHANGELOG.md` for user-visible or milestone changes.
6. **Submit Honest Completion Report:** Follow the Completion Report section in `tasks/TASK_TEMPLATE.md`, explicitly listing files changed, commands run with real outcomes, unverified items, and any known limitations.

---

## 8. Non-Negotiable Security & Quality Reminders

- **Never** execute arbitrary PHP or JavaScript stored in page documents.
- **Never** trust `_wppb_document` JSON on save or on render — validate schema, element types, nesting depth, URLs, HTML tags (`wp_kses`), and CSS property/value allowlists on the server.
- **Always** check capabilities (`current_user_can( 'edit_post', $post_id )`) and REST permissions / nonces before mutating or exposing unpublished post data.
- **Always** wrap JSON strings with `wp_slash()` before passing to `update_post_meta()` so WordPress does not corrupt JSON escape sequences.
- **Never** modify WordPress core files or require LocalWP configuration hacks.
