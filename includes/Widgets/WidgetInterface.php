<?php
/**
 * Contract for all core and third-party WP Page Builder widgets.
 *
 * @package WPPB
 */

declare(strict_types=1);

namespace WPPB\Widgets;

/**
 * Declarative widget registration and safe server-side rendering interface.
 *
 * @since 0.1.0
 */
interface WidgetInterface {

	/**
	 * Return the unique slug identifying this widget type (e.g., `'heading'`).
	 *
	 * @since 0.1.0
	 *
	 * @return string
	 */
	public function get_type(): string;

	/**
	 * Return the human-readable widget label shown in the editor library.
	 *
	 * @since 0.1.0
	 *
	 * @return string
	 */
	public function get_label(): string;

	/**
	 * Return the editor category slug (`'layout'`, `'basic'`, or `'media'`).
	 *
	 * @since 0.1.0
	 *
	 * @return string
	 */
	public function get_category(): string;

	/**
	 * Return the icon identifier representing this widget in the library panel.
	 *
	 * @since 0.1.0
	 *
	 * @return string
	 */
	public function get_icon(): string;

	/**
	 * Return whether this element accepts nested child elements (`true` only for `container`).
	 *
	 * @since 0.1.0
	 *
	 * @return bool
	 */
	public function supports_children(): bool;

	/**
	 * Return the declarative Content tab field schema keyed by field name.
	 *
	 * @since 0.1.0
	 *
	 * @return array<string, array<string, mixed>>
	 */
	public function get_content_schema(): array;

	/**
	 * Return supported Style tab groups (`layout`, `sizing`, `typography`, `colors`, `background`, `spacing`, `border`).
	 *
	 * @since 0.1.0
	 *
	 * @return array<int, string>
	 */
	public function get_style_supports(): array;

	/**
	 * Return the inner CSS selector target per `styleTargetMap` (`''` for wrapper-only elements like `container`).
	 *
	 * @since 0.1.0
	 *
	 * @return string
	 */
	public function get_inner_style_selector(): string;

	/**
	 * Hydrate default content values from the widget's content schema.
	 *
	 * @since 0.1.0
	 *
	 * @return array<string, mixed>
	 */
	public function get_default_content(): array;

	/**
	 * Render escaped semantic HTML for this element.
	 *
	 * Implementations must treat `$element` as untrusted input even when loaded from post meta.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string, mixed> $element       Normalized element payload.
	 * @param string               $children_html Pre-rendered HTML for child elements (if supported).
	 * @param RenderContext        $context       Rendering context carrying post ID and icon registry.
	 * @return string Escaped HTML markup.
	 */
	public function render( array $element, string $children_html, RenderContext $context ): string;
}
