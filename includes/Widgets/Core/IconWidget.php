<?php
/**
 * Standalone Icon core widget (curated ISC registry only per ADR-007).
 *
 * @package WPPB
 */

declare(strict_types=1);

namespace WPPB\Widgets\Core;

use WPPB\Widgets\AbstractWidget;
use WPPB\Widgets\RenderContext;

/**
 * Renders a curated inline SVG icon with strict allowlist lookup and accessibility handling.
 *
 * @since 0.1.0
 */
final class IconWidget extends AbstractWidget {

	/**
	 * {@inheritDoc}
	 */
	public function get_type(): string {
		return 'icon';
	}

	/**
	 * {@inheritDoc}
	 */
	public function get_label(): string {
		return function_exists( '__' ) ? __( 'Icon', 'wp-page-builder' ) : 'Icon';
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
		return 'star';
	}

	/**
	 * {@inheritDoc}
	 */
	public function get_inner_style_selector(): string {
		return '.wppb-icon-svg';
	}

	/**
	 * {@inheritDoc}
	 */
	public function get_content_schema(): array {
		return array(
			'iconName'  => array(
				'type'    => 'icon',
				'label'   => function_exists( '__' ) ? __( 'Icon', 'wp-page-builder' ) : 'Icon',
				'default' => 'star',
			),
			'size'      => array(
				'type'    => 'number',
				'label'   => function_exists( '__' ) ? __( 'Size (px)', 'wp-page-builder' ) : 'Size (px)',
				'default' => 32,
				'min'     => 12,
				'max'     => 256,
			),
			'color'     => array(
				'type'    => 'color',
				'label'   => function_exists( '__' ) ? __( 'Color', 'wp-page-builder' ) : 'Color',
				'default' => '#2563eb',
			),
			'ariaLabel' => array(
				'type'      => 'text',
				'label'     => function_exists( '__' ) ? __( 'Accessible Label', 'wp-page-builder' ) : 'Accessible Label',
				'default'   => '',
				'maxLength' => 160,
			),
			'link'      => array(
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
		return array( 'sizing', 'colors', 'spacing', 'border' );
	}

	/**
	 * {@inheritDoc}
	 */
	public function render( array $element, string $children_html, RenderContext $context ): string {
		$content    = $this->get_content( $element );
		$icon_name  = is_string( $content['iconName'] ?? null ) ? $content['iconName'] : 'star';
		$size       = isset( $content['size'] ) && is_numeric( $content['size'] ) ? (int) $content['size'] : 32;
		$color      = $this->sanitize_color( $content['color'] ?? '#2563eb' );
		$aria_label = is_string( $content['ariaLabel'] ?? null ) ? trim( $content['ariaLabel'] ) : '';
		$link       = $this->sanitize_link( $content['link'] ?? array() );

		$svg = $context->icons->get_svg( $icon_name, $size, 'wppb-icon-svg', $aria_label );
		if ( '' === $svg ) {
			return '';
		}

		$style_attr = '' !== $color
			? ' style="' . $this->esc_attribute( 'color:' . $color . ';' ) . '"'
			: '';

		$inner = $this->wrap_with_link( $svg, $link, 'wppb-icon-link' );

		return sprintf( '<div class="wppb-icon"%s>%s</div>', $style_attr, $inner );
	}
}
