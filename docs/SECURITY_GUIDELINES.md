# Security Guidelines

Security is a **non-negotiable architectural requirement** of WP Page Builder. A page builder sits at the intersection of WordPress Admin authorization, user-authored rich content, dynamic CSS generation, and public HTML output—making it a high-value target for Stored XSS, CSRF, Broken Access Control, and CSS Injection.

---

## 1. Core Security Principles

1. **Zero Arbitrary Code Execution:** Never store, evaluate, or execute arbitrary PHP, JavaScript, `<script>` tags, inline event handlers (`onclick`, `onerror`), or raw `<style>` blocks from page documents.
2. **Defense in Depth (Untrusted Persisted Data):** Never assume `_wppb_document` in the database is safe just because it passed save-time validation. Database imports, direct SQL edits, compromised plugins, or schema bugs can tamper with meta values. **Always treat stored JSON as untrusted input at render time too.**
3. **Least Privilege:** Every admin route and REST endpoint must check object-level WordPress capabilities (`edit_post` for a specific `$post_id`), never merely `is_user_logged_in()` or generic `read`.
4. **Strict Allowlisting Over Denylisting:** Allowlist permitted element types, HTML tags, URL schemes, video embed hosts, icon IDs, CSS properties, and CSS units. Never rely on regex blacklists (like stripping `<script>`).
5. **Fail Closed & Fail Safely:** If validation fails, reject the request with `WP_Error`. If stored data is corrupted at render time, skip malformed nodes safely without leaking stack traces or causing PHP fatals.

---

## 2. Threat Model & Mitigations

| Threat | Attack Vector | Mandatory Mitigation |
| :--- | :--- | :--- |
| **Broken Access Control (IDOR)** | Low-privileged user (`Subscriber`, or `Author` targeting another user's page) calls `GET`/`PUT /wppb/v1/documents/{post_id}` or `admin.php?action=wppb_edit&post={id}`. | Enforce `current_user_can( 'edit_post', $post_id )` AND verify the post exists and is an allowed post type on every endpoint and admin action. |
| **CSRF** | Attacker tricks an admin into submitting a cross-site request to overwrite a page or toggle builder mode. | WordPress REST API cookie auth requires valid `X-WP-Nonce` (`wp_rest`). Any non-REST admin form/action must verify a specific `wp_nonce_field()` / `check_admin_referer()` nonce. |
| **Stored XSS (Content Fields)** | Malicious HTML/JS injected into Heading, Text, Button, Image alt/caption, or Icon Box fields. | Sanitize on save AND escape on render: `esc_html()` for plain text, `esc_attr()` for attributes, `wp_kses()` with strict minimal tag allowlist for Text widget rich content. |
| **Stored XSS (URLs & Links)** | `javascript:alert(1)` or `data:text/html,...` placed in Button, Heading, Image, Icon, or Video URLs. | Validate URL schemes strictly (`http`, `https`, and `mailto`/`tel` for links; `http`/`https` only for media/images). Always render with `esc_url()`. Add `rel="noopener noreferrer"` automatically when `target="_blank"`. |
| **Stored XSS (SVG Icons)** | Malicious `<svg><script>` payload injected into Icon or Icon Box widget. | **No user-uploaded raw SVG in MVP.** Only allow icon IDs present in the server-side `IconRegistry` allowlist. |
| **CSS Injection / Style Tag Breakout** | Payload like `red; } </style><script>alert(1)</script>` or `url(javascript:alert(1))` in style JSON. | Structured style schema (numeric `{ value, unit }` objects, validated hex/rgb colors, enum keywords) + `CssSanitizer` strict allowlist + strip `</style>` and control chars before `wp_add_inline_style()`. |
| **Iframe Clickjacking / Malicious Embeds** | Attacker puts arbitrary phishing URL in Video widget. | Strict Video provider parser: extract verified YouTube video ID or Vimeo numeric ID and construct the canonical `https://www.youtube-nocookie.com/embed/{id}` or `https://player.vimeo.com/video/{id}` URL server-side; or verify local WordPress media attachment ID + allowed video MIME type (`video/mp4`, `video/webm`). |
| **Denial of Service (Tree Bomb)** | Cyclic `parentId` references, deeply nested containers (depth 500), or multi-megabyte JSON payload causing infinite recursion or OOM. | Enforce payload size limit (e.g., 2 MB max), max element count (e.g., 2,000 elements in MVP), max nesting depth (**10 levels**), strict ID regex (`/^el_[a-z0-9]{8,16}$/`), and cycle detection (`$visited` set) in both `SchemaValidator` and `DocumentRenderer`. |
| **Information Disclosure** | Unauthorized user reads draft/private post content via `GET /wppb/v1/documents/{post_id}`. | `GET` requires `current_user_can( 'edit_post', $post_id )`—even for published posts, the editor endpoint is strictly for authorized editors, never anonymous users. |

---

## 3. WordPress Authorization & Nonce Rules

### 3.1 Admin Editor Entry Point (`admin.php?action=wppb_edit&post={id}`)
Before rendering the editor shell HTML:
1. Validate `$post_id = absint( $_GET['post'] ?? 0 )`.
2. Verify `get_post( $post_id )` exists and its `post_type` is supported (default: `'page'`, filterable via `wppb_supported_post_types`).
3. Verify `current_user_can( 'edit_post', $post_id )`; otherwise call `wp_die( esc_html__( 'You do not have permission to edit this post.', 'wp-page-builder' ), 403 )`.
4. Send standard security headers (`X-Frame-Options: SAMEORIGIN`, `no-cache` headers via `nocache_headers()`).

### 3.2 REST API (`wppb/v1`)
- Every route **must** define an explicit `permission_callback` (never `'__return_true'`).
- Rely on WordPress REST API built-in cookie + `X-WP-Nonce` verification (never bypass REST authentication).
- Validate route arguments (`post_id`) with integer sanitization and positive bounds.

---

## 4. Input Sanitization & Output Escaping Matrix

| Data Type | Save-Time Validation / Sanitization | Render-Time Escaping |
| :--- | :--- | :--- |
| Plain text (`heading.text`, `button.label`, `image.alt`, `meta.label`) | `sanitize_text_field()` (preserving valid UTF-8, stripping tags/control chars) | `esc_html()` or `esc_attr()` |
| Rich text (`text.html`) | `wp_kses( $value, $allowed_text_tags )` — allowed tags strictly limited to `p`, `br`, `strong`, `b`, `em`, `i`, `u`, `ul`, `ol`, `li`, `a[href,target,rel]`, `span` (no `style`, no `on*`, no `script`, no `iframe`) | Re-run `wp_kses( $value, $allowed_text_tags )` on render |
| HTML tag selector (`heading.tag`, `container.htmlTag`) | Strict `in_array( $tag, $allowed_tags, true )` check (`h1`–`h6`; `div`, `section`, `article`, `header`, `footer`, `main`) | `tag_escape()` / verified allowlisted literal |
| Links (`url`) | `esc_url_raw( $url, [ 'http', 'https', 'mailto', 'tel' ] )` | `esc_url( $url, [ 'http', 'https', 'mailto', 'tel' ] )` |
| Image URL (HTML `<img>`) | Prefer verified WP `attachmentId` (`wp_get_attachment_image_url()`); fallback URL restricted to `http`/`https` via `esc_url_raw()` | `esc_url()` |
| Background Image URL (CSS `url("...")`) | Restrict to `http`/`https` via `esc_url_raw()`, then reject or percent-encode `(`, `)`, `'`, `"`, `\`, and control/newline chars so URLs cannot break out of CSS `url("...")` | Verified sanitized literal inside `CssCompiler` |
| Element ID | Regex `/^el_[a-z0-9]{8,16}$/` | `esc_attr()` / `sanitize_html_class()` |
| Icon name | `IconRegistry::has( $name )` exact key lookup | Static trusted SVG markup from `IconRegistry` |
| Colors | Strict regex for `#RGB`, `#RRGGBB`, `#RRGGBBAA`, `rgb(n, n, n)`, `rgba(n, n, n, a)` with bounded numeric channels | Verified literal output in `CssCompiler` |
| Numeric CSS dimensions | Finite float/int within sane bounds (e.g., `-5000` to `5000`) + unit strictly in allowlist (`px`, `rem`, `em`, `%`, `vw`, `vh`, `unitless`) | Cast numeric + allowlisted unit literal |

---

## 5. Safe Storage of JSON in WordPress Post Meta

WordPress's `update_post_meta()` calls `wp_unslash()` internally. To prevent data corruption or broken JSON strings:

```php
$json = wp_json_encode( $sanitized_document );
if ( false === $json ) {
    return new \WP_Error( 'wppb_encode_failed', __( 'Failed to encode document.', 'wp-page-builder' ) );
}
update_post_meta( $post_id, '_wppb_document', wp_slash( $json ) );
update_post_meta( $post_id, '_wppb_compiled_css', wp_slash( $compiled_css ) );
```

When reading with `get_post_meta( $post_id, '_wppb_document', true )`, always validate that the result is a non-empty string, decode with `json_decode( $raw, true, 32 )`, and check `json_last_error() === JSON_ERROR_NONE`.

---

## 6. Plugin Lifecycle Security (Activation, Deactivation, Uninstall)

- **Activation:** Check minimum PHP (`8.1`) and WordPress (`6.5`) versions gracefully; if unmet, deactivate cleanly and display an admin notice instead of throwing a fatal error. Do not create unnecessary DB tables or write files to `wp-content/`.
- **Deactivation:** Remove temporary scheduled hooks or transient caches if any exist. **Never delete user page data on deactivation**—users frequently deactivate plugins temporarily during troubleshooting.
- **Uninstall (`uninstall.php`):**
  - Always check `if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) { exit; }`.
  - **Default Conservative Policy (Pending confirmation in `ADR-008`):** Preserve `_wppb_document` post meta by default unless the site administrator explicitly opts in to "Delete all plugin data on uninstall" (or clean up only plugin options/transients). Never leave orphaned fatal hooks when uninstalled.

---

## 7. Security Review Checklist (Required Before Phase 10 Release)

- [ ] Every PHP file starts with direct-access guard (`defined( 'ABSPATH' ) || exit;`) or lives strictly under PSR-4 class loading with no top-level side effects.
- [ ] Every REST route has an explicit, tested `permission_callback`.
- [ ] Zero `$_GET`, `$_POST`, `$_REQUEST`, or `$_SERVER` values used without `wp_unslash()` + strict sanitization.
- [ ] Zero raw `echo` of unescaped variables; PHPCS `WordPress.Security.*` sniffs report zero errors.
- [ ] All XSS, URL scheme, video embed, CSS injection, and corrupted-meta test cases in `docs/TESTING_STRATEGY.md` pass.
- [ ] No sensitive stack traces, file paths, or DB errors returned in REST responses or rendered in public HTML.
