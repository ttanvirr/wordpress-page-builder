# Phase 01 — Plugin Foundation

- **Phase Status:** Implementation Complete *(Pending PHP/Composer & LocalWP Verification)*
- **Depends On:** Phase 00 (Product Planning — Complete)

---

## 1. Phase Objective

Create a clean, installable WordPress plugin skeleton with PSR-4 autoloading, build/lint/test tooling (`@wordpress/scripts`, TypeScript, ESLint, Jest, Composer, PHPUnit, PHPCS WPCS), and authenticated WordPress Admin integration ready for Phase 02's visual editor shell.

---

## 2. Phase 01 Tasks

| Task ID | Title | Status | Spec |
| :--- | :--- | :--- | :--- |
| `P01-T01` | WordPress Plugin Bootstrap, PSR-4 Autoloading, and Build/Lint Tooling Setup | Complete | [P01-T01-plugin-bootstrap.md](P01-T01-plugin-bootstrap.md) |
| `P01-T02` | WordPress Admin Integration & Authenticated Editor Entry Point | Complete | [P01-T02-admin-integration.md](P01-T02-admin-integration.md) |

---

## 3. Phase 01 Exit Criteria

- [ ] Plugin activates and deactivates cleanly on LocalWP with `WP_DEBUG = true` and zero PHP warnings/notices.
- [x] `npm run build` produces `build/editor.js` and `build/editor.asset.php` cleanly.
- [ ] Visiting `admin.php?action=wppb_edit&post={id}` renders the mounted React shell for authorized users (with required WordPress asset/media print hooks) and returns 403/`wp_die` for unauthorized users.
- [ ] PHP (`phpcs`, `phpunit`) and JS/TS (`tsc --noEmit`, `lint`, `test-unit-js`) checks execute and pass.
- [ ] LocalWP installation instructions in `README.md` are verified.
