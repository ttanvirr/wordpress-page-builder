<?php
/**
 * Rich Text core widget (aligned with TipTap allowlist per ADR-011).
 *
 * @package WPPB
 */

declare(strict_types=1);

namespace WPPB\Widgets\Core;

use WPPB\Widgets\AbstractWidget;
use WPPB\Widgets\RenderContext;

/**
 * Renders formatted body copy strictly sanitized via `ALLOWED_RICH_TEXT_TAGS`.
 *
 * @since 0.1.0
 */
final class TextWidget extends AbstractWidget {

	/**
	 * {@inheritDoc}
	 */
	public function get_type(): string {
		return 'text';
	}

	/**
	 * {@inheritDoc}
	 */
	public function get_label(): string {
		return function_exists( '__' ) ? __( 'Text', 'wp-page-builder' ) : 'Text';
	}

	/**
	 * {@inheritDoc}
	 */
	public function get_category(): string {
		return 'basic';
	}

	/**
	 * {@inheritDoc}
	 */
	public function get_icon(): string {
		return 'file-text';
	}

	/**
	 * {@inheritDoc}
	 */
	public function get_inner_style_selector(): string {
		return '.wppb-text';
	}

	/**
	 * {@inheritDoc}
	 */
	public function get_content_schema(): array {
		return array(
			'html' => array(
				'type'        => 'richtext',
				'label'       => function_exists( '__' ) ? __( 'Content', 'wp-page-builder' ) : 'Content',
				'default'     => '<p>Add rich body copy here. Format text with bold, italic, underline, lists, and links.</p>',
				'allowedTags' => array_keys( self::ALLOWED_RICH_TEXT_TAGS ),
			),
		);
	}

	/**
	 * {@inheritDoc}
	 */
	public function get_style_supports(): array {
		return array( 'sizing', 'typography', 'colors', 'spacing', 'border' );
	}

	/**
	 * {@inheritDoc}
	 */
	public function render( array $element, string $children_html, RenderContext $context ): string {
		$content = $this->get_content( $element );
		$safe    = $this->sanitize_rich_text( $content['html'] ?? '' );

		return sprintf( '<div class="wppb-text">%s</div>', $safe );
	}
}
