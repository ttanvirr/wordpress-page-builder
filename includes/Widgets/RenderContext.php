<?php
/**
 * Context object passed to widget `render()` calls.
 *
 * @package WPPB
 */

declare(strict_types=1);

namespace WPPB\Widgets;

/**
 * Carries document metadata and curated services needed during safe HTML rendering.
 *
 * @since 0.1.0
 */
final class RenderContext {

	/**
	 * Constructor.
	 *
	 * @since 0.1.0
	 *
	 * @param int          $post_id           WordPress post ID being rendered.
	 * @param IconRegistry $icons             Curated SVG icon registry.
	 * @param bool         $is_editor_preview Whether rendering inside an editor preview context.
	 */
	public function __construct(
		public readonly int $post_id,
		public readonly IconRegistry $icons,
		public readonly bool $is_editor_preview = false
	) {
	}
}
