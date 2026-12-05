# UI/UX Guidelines

This document defines the **original visual design system, workspace ergonomics, and accessibility standards** for WP Page Builder.

> **Originality Rule:** Do **not** copy the visual theme, color palette, panel chrome, icon designs, or distinctive layout arrangements of Elementor or any other page builder. Our interface must feel calm, crisp, modern, and distinctly our own.

---

## 1. Design Philosophy

1. **Content-First Neutral Chrome:** The editor interface should recede visually so the user's page design—its colors, typography, and whitespace—remains the focal point.
2. **Spatial Clarity Over Hidden Menus:** Keep primary actions visible and predictable: elements on the left, live canvas in the center, contextual controls on the right, document/viewport controls on top.
3. **Progressive Disclosure:** Show essential controls immediately; group secondary controls (e.g., border radius, background positioning) into clean collapsible accordion sections to prevent inspector fatigue.
4. **Honest WYSIWYG Parity:** What the user sees inside the canvas iframe at Desktop, Tablet, and Mobile widths must faithfully reflect our compiled frontend HTML/CSS (`frontend-base.css` + neutral canvas defaults + block-theme global styles when available), while acknowledging that exact third-party classic theme chrome is verified in Preview / Public view.
5. **Responsive Transparency:** Always make it visually obvious whether a style value is **explicitly set** on the active breakpoint or **inherited** from a larger breakpoint.

---

## 2. Original Visual Language & Design Tokens

Use a **clean light-neutral workspace** with high-contrast slate typography and a crisp indigo-blue focus accent (distinct from dark-magenta/charcoal third-party builder themes).

| Token | Value | Usage |
| :--- | :--- | :--- |
| `--wppb-ui-canvas-backdrop` | `#eef2f6` | Subtle neutral stage behind the centered canvas iframe |
| `--wppb-ui-surface` | `#ffffff` | Top toolbar, left panel, right inspector background |
| `--wppb-ui-surface-subtle` | `#f8fafc` | Accordion headers, input fields, widget cards |
| `--wppb-ui-border` | `#e2e8f0` | 1px panel dividers and control borders |
| `--wppb-ui-text-primary` | `#0f172a` | Labels, headings, active control values |
| `--wppb-ui-text-secondary` | `#475569` | Section headers, helper text, inactive tabs |
| `--wppb-ui-text-muted` | `#94a3b8` | Placeholders, inherited responsive values |
| `--wppb-ui-accent` | `#2563eb` | Selection outlines, primary Save button, active tab indicator |
| `--wppb-ui-accent-hover` | `#1d4ed8` | Primary button hover |
| `--wppb-ui-accent-soft` | `#eff6ff` | Selected card tint, active responsive override indicator |
| `--wppb-ui-drop-line` | `#0ea5e9` | Drag-and-drop insertion indicator line (2px + end caps) |
| `--wppb-ui-danger` | `#dc2626` | Delete actions, validation error borders/messages |
| `--wppb-ui-success` | `#16a34a` | Saved confirmation badge |
| `--wppb-ui-font-sans` | `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif` | Editor UI typography (zero external font requests) |
| `--wppb-ui-radius-sm` | `4px` | Inputs, badges, small icon buttons |
| `--wppb-ui-radius-md` | `6px` | Widget cards, primary buttons, alerts |

---

## 3. Workspace Layout Architecture

The editor fills `100vw × 100vh` (`overflow: hidden`) with a fixed four-region workbench:

```text
+-------------------------------------------------------------------------+
| TOP TOOLBAR (52px height)                                               |
| [← WP]  Page Title (Draft)  | [Desktop] [Tablet] [Mobile] | [Undo][Redo] [Preview] [Save] |
+-------------------+-----------------------------------+-----------------+
| LEFT PANEL        | CENTRAL CANVAS STAGE              | RIGHT PANEL     |
| (260px fixed)     | (flex: 1, centered iframe)        | (300px fixed)   |
|                   |                                   |                 |
| [Search widgets]  |   +---------------------------+   | Selected:       |
|                   |   |  Live Iframe Viewport     |   | Heading  [↑][⧉][🗑]
| LAYOUT            |   |  (1280 / 768 / 375 px)    |   |                 |
| [ Container ]     |   |                           |   | [Content|Style] |
|                   |   |  +---------------------+  |   |                 |
| BASIC             |   |  | Selected Element    |  |   | ▸ Typography    |
| [Heading] [Text]  |   |  +---------------------+  |   | ▸ Spacing       |
| [Button] [Divider]|   |                           |   | ▸ Colors        |
| [Spacer] [Icon]   |   +---------------------------+   | ▸ Border        |
| [Icon Box]        |                                   |                 |
|                   |                                   |                 |
| MEDIA             |                                   |                 |
| [Image] [Video]   |                                   |                 |
+-------------------+-----------------------------------+-----------------+
```

### 3.1 Top Toolbar (`52px`)
- **Left zone:** "Back to WordPress" link (prompts if unsaved changes exist), collapsible Left/Right panel toggles, current page title with status badge (`Draft` / `Published`), and subtle unsaved dot indicator when `isDirty === true`.
- **Center zone:** Segmented responsive switcher (`Desktop 1280px`, `Tablet 768px`, `Mobile 375px`) with clear active state and auto-fit scale readout when Desktop is scaled to fit smaller laptop screens (e.g., `1280px · 56%`).
- **Right zone:** Undo / Redo icon buttons (Phase 09), Preview button (opens WordPress draft preview or published permalink in a new tab), and primary status-aware save controls (**Save Draft** + **Publish** for unpublished posts when user can publish; **Update** for published posts) with saving spinner / "Saved" feedback / error state.

### 3.2 Left Panel — Element & Widget Library (`260px`, Collapsible)
- Search filter input at top (filters widgets by name/keywords in real time).
- Categorized 2-column grid of compact cards (`Layout`, `Basic`, `Media`), each with a crisp 20px stroke icon (from Lucide / curated ISC SVG set) and short label.
- Supports **two insertion flows**:
  1. **Drag-and-drop** onto the canvas into an exact position.
  2. **Click-to-insert** (accessible keyboard/mouse alternative: appends into the currently selected container, or inserts into the last root container / creates a new root container if canvas is empty).

### 3.3 Central Canvas Stage (`flex: 1`)
- Renders the page inside a centered, same-origin `<iframe>` over the `--wppb-ui-canvas-backdrop` surface with subtle elevation shadow.
- **Desktop Virtual Width & Auto-Fit Scaling:** Desktop mode sets the iframe's internal width to `1280px` and applies CSS `transform: scale(...)` automatically whenever the central stage is narrower than `1280px` (e.g., on `1280px`–`1440px` laptops with both side panels open). This guarantees Desktop mode never accidentally triggers Tablet (`<= 1024px`) or Mobile (`<= 767px`) media queries. Collapsing either panel expands the scale immediately.
- **Hover state:** Thin dashed `1px` accent outline (`rgba(37, 99, 235, 0.5)`).
- **Selected state:** Solid `2px` `--wppb-ui-accent` outline + compact floating top-left pill displaying element label and quick icon buttons (`Select Parent ↑`, `Duplicate`, `Delete`).
- **Hidden-on-Device State (Phase 08):** Elements with `hideOnDesktop`/`Tablet`/`Mobile` active for the current preview device remain selectable in the canvas at reduced opacity (`0.35`) with a subtle dashed border and `"Hidden on <Device>"` pill—while compiling to `display: none` on the public frontend.
- **Empty Canvas State:** Clean centered card with a clear **"Add Your First Container"** button and brief drag-or-click hint.
- **Empty Container State:** Subtle dashed inner drop zone (`min-height: 80px`, muted label `"Drop widgets here"`) visible **only** inside the editor—never rendered on the public frontend.
- **Drop Indicator:** High-visibility `2px` `--wppb-ui-drop-line` horizontal or vertical insertion bar (matching parent container's `flex-direction`) showing exact placement before drop.

### 3.4 Right Panel — Contextual Inspector (`300px`, Collapsible)
- **Header:** Shows selected element type/label + quick actions (`Select Parent`, `Duplicate`, `Delete`). When nothing is selected, displays **Page Settings** (document title display, builder mode status, "Switch back to WordPress Editor" action with confirmation).
- **Two Top Tabs:**
  - **Content:** Widget-specific semantic inputs (text, tag selector, media picker, URL/link options, icon picker).
  - **Style:** Collapsible accordion groups rendered dynamically based on the selected element's `styleSupports` (Layout, Sizing, Typography, Colors, Background, Spacing, Border).
- **Responsive Override UX (Phase 08):**
  - Responsive-capable fields display a compact device icon badge next to their label.
  - When viewing Tablet or Mobile:
    - If inherited: input displays the inherited value as a muted placeholder/indicator (`--wppb-ui-text-muted`).
    - If overridden on the current device: small blue indicator dot appears alongside a one-click **"Reset override"** button.
- **Spacing Control UX:**
  - 4-side grid (`Top`, `Right`, `Bottom`, `Left`) with a unit selector (`px`, `rem`, `%`) and a **Link/Unlink all sides** toggle button.

---

## 4. Interaction Patterns & Feedback

- **Save Lifecycle Feedback:**
  - Idle & clean: `Save` (enabled or muted "Saved" state).
  - Unsaved changes: `Save` highlighted + unsaved indicator dot in toolbar + `beforeunload` browser confirmation on tab close.
  - Saving: Disabled button with inline spinner `"Saving..."`.
  - Success: Brief non-blocking toast (`"Page saved"`, auto-dismiss after 3s).
  - Error: Persistent dismissible alert banner with human-readable error message from REST API (never silent failure).
- **Keyboard Shortcuts (Phase 09):**
  - `Ctrl/Cmd + S`: Save document (prevent browser "Save Page As" dialog).
  - `Ctrl/Cmd + Z`: Undo.
  - `Ctrl/Cmd + Shift + Z` or `Ctrl/Cmd + Y`: Redo.
  - `Ctrl/Cmd + D`: Duplicate selected element.
  - `Delete` / `Backspace`: Delete selected element — **strictly ignored** whenever focus is inside `<input>`, `<textarea>`, `<select>`, or `[contenteditable="true"]`.
  - `Escape`: Deselect current element (or close open popover/modal first).

---

## 5. Accessibility Standards (WCAG 2.1 AA Target)

### 5.1 Editor UI Accessibility
- Minimum 4.5:1 text contrast ratio for normal text and 3:1 for UI borders/icons across all design tokens above.
- Every icon-only button (`Undo`, `Redo`, `Delete`, `Duplicate`, `Desktop/Tablet/Mobile`, `Link sides`) must include an explicit `aria-label` and visible `title`/tooltip.
- Every inspector input must be associated with a `<label htmlFor="...">` or `aria-labelledby`.
- Visible `:focus-visible` focus rings (`2px solid var(--wppb-ui-accent)`, `2px` offset) on all interactive controls.
- Full non-drag fallback: users must be able to insert widgets via keyboard click-to-insert and reorder elements without requiring pointer drag-and-drop.
- Toast notifications and save status changes must announce via an `aria-live="polite"` region (and `aria-live="assertive"` for errors).

### 5.2 Public Frontend Output Accessibility
- Semantic HTML landmarks and heading tags (`h1`–`h6` chosen explicitly; never style `<p>` as fake headings by default).
- Image widget always outputs an `alt` attribute (`alt=""` only when intentionally decorative; pre-filled from WordPress Media Library alt text on selection).
- Icon widget outputs `aria-hidden="true"` when decorative, or `role="img" aria-label="..."` when an accessible label is provided; linked icon widgets require an accessible label.
- Button widget renders a real `<a href="...">` (or `<button type="button">` if no URL is set) with clean keyboard focus visibility.
- Video embeds always include a descriptive `title` attribute on `<iframe>` elements.
