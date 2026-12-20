<?php
/**
 * Button core widget.
 *
 * @package WPPB
 */

declare(strict_types=1);

namespace WPPB\Widgets\Core;

use WPPB\Widgets\AbstractWidget;
use WPPB\Widgets\RenderContext;

/**
 * Renders an accessible call-to-action link (or `<button>` when no URL is set).
 *
 * @since 0.1.0
 */
final class ButtonWidget extends AbstractWidget {

	/**
	 * {@inheritDoc}
	 */
	public function get_type(): string {
		return 'button';
	}

	/**
	 * {@inheritDoc}
	 */
	public function get_label(): string {
		return function_exists( '__' ) ? __( 'Button', 'wp-page-builder' ) : 'Button';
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
		return 'arrow-right';
	}

	/**
	 * {@inheritDoc}
	 */
	public function get_inner_style_selector(): string {
		return '.wppb-button';
	}

	/**
	 * {@inheritDoc}
	 */
	public function get_content_schema(): array {
		return array(
			'label'        => array(
				'type'      => 'text',
				'label'     => function_exists( '__' ) ? __( 'Button Text', 'wp-page-builder' ) : 'Button Text',
				'default'   => function_exists( '__' ) ? __( 'Learn More', 'wp-page-builder' ) : 'Learn More',
				'maxLength' => 120,
			),
			'link'         => array(
				'type'    => 'link',
				'label'   => function_exists( '__' ) ? __( 'Link', 'wp-page-builder' ) : 'Link',
				'default' => array(
					'url'      => '',
					'newTab'   => false,
					'nofollow' => false,
				),
			),
			'iconName'     => array(
				'type'    => 'icon',
				'label'   => function_exists( '__' ) ? __( 'Icon', 'wp-page-builder' ) : 'Icon',
				'default' => '',
			),
			'iconPosition' => array(
				'type'    => 'select',
				'label'   => function_exists( '__' ) ? __( 'Icon Position', 'wp-page-builder' ) : 'Icon Position',
				'default' => 'end',
				'options' => array(
					array(
						'value' => 'start',
						'label' => function_exists( '__' ) ? __( 'Before Text', 'wp-page-builder' ) : 'Before Text',
					),
					array(
						'value' => 'end',
						'label' => function_exists( '__' ) ? __( 'After Text', 'wp-page-builder' ) : 'After Text',
					),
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
		$content       = $this->get_content( $element );
		$label         = $this->esc_text( $content['label'] ?? '' );
		$link          = $this->sanitize_link( $content['link'] ?? array() );
		$icon_name     = is_string( $content['iconName'] ?? null ) ? $content['iconName'] : '';
		$icon_position = 'start' === ( $content['iconPosition'] ?? 'end' ) ? 'start' : 'end';

		$icon_svg = '' !== $icon_name
			? $context->icons->get_svg( $icon_name, 16, 'wppb-button-icon' )
			: '';

		$inner = 'start' === $icon_position
			? $icon_svg . '<span class="wppb-button-label">' . $label . '</span>'
			: '<span class="wppb-button-label">' . $label . '</span>' . $icon_svg;

		if ( '' !== $link['url'] ) {
			return $this->wrap_with_link( $inner, $link, 'wppb-button' );
		}

		return sprintf( '<button type="button" class="wppb-button">%s</button>', $inner );
	}
}
