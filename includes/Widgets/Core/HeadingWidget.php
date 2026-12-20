<?php
/**
 * Heading core widget.
 *
 * @package WPPB
 */

declare(strict_types=1);

namespace WPPB\Widgets\Core;

use WPPB\Widgets\AbstractWidget;
use WPPB\Widgets\RenderContext;

/**
 * Renders semantic `h1`-`h6` headings with optional safe anchor wrapping.
 *
 * @since 0.1.0
 */
final class HeadingWidget extends AbstractWidget {

	/**
	 * Allowed semantic heading tags.
	 *
	 * @since 0.1.0
	 * @var array<int, string>
	 */
	public const ALLOWED_TAGS = array( 'h1', 'h2', 'h3', 'h4', 'h5', 'h6' );

	/**
	 * {@inheritDoc}
	 */
	public function get_type(): string {
		return 'heading';
	}

	/**
	 * {@inheritDoc}
	 */
	public function get_label(): string {
		return function_exists( '__' ) ? __( 'Heading', 'wp-page-builder' ) : 'Heading';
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
		return '.wppb-heading';
	}

	/**
	 * {@inheritDoc}
	 */
	public function get_content_schema(): array {
		return array(
			'text' => array(
				'type'        => 'text',
				'label'       => function_exists( '__' ) ? __( 'Heading Text', 'wp-page-builder' ) : 'Heading Text',
				'default'     => function_exists( '__' ) ? __( 'Add Your Heading', 'wp-page-builder' ) : 'Add Your Heading',
				'placeholder' => function_exists( '__' ) ? __( 'Enter heading text', 'wp-page-builder' ) : 'Enter heading text',
				'maxLength'   => 300,
			),
			'tag'  => array(
				'type'    => 'select',
				'label'   => function_exists( '__' ) ? __( 'HTML Tag', 'wp-page-builder' ) : 'HTML Tag',
				'default' => 'h2',
				'options' => array(
					array(
						'value' => 'h1',
						'label' => 'H1',
					),
					array(
						'value' => 'h2',
						'label' => 'H2',
					),
					array(
						'value' => 'h3',
						'label' => 'H3',
					),
					array(
						'value' => 'h4',
						'label' => 'H4',
					),
					array(
						'value' => 'h5',
						'label' => 'H5',
					),
					array(
						'value' => 'h6',
						'label' => 'H6',
					),
				),
			),
			'link' => array(
				'type'    => 'link',
				'label'   => function_exists( '__' ) ? __( 'Link', 'wp-page-builder' ) : 'Link',
				'default' => array(
					'url'      => '',
					'newTab'   => false,
					'nofollow' => false,
				),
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
		$tag     = $this->sanitize_tag( $content['tag'] ?? 'h2', self::ALLOWED_TAGS, 'h2' );
		$text    = $this->esc_text( $content['text'] ?? '' );
		$link    = $this->sanitize_link( $content['link'] ?? array() );

		$inner = $this->wrap_with_link( $text, $link, 'wppb-heading-link' );

		return sprintf(
			'<%1$s class="wppb-heading">%2$s</%1$s>',
			$tag,
			$inner
		);
	}
}
