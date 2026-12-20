<?php
/**
 * Icon Box core widget.
 *
 * @package WPPB
 */

declare(strict_types=1);

namespace WPPB\Widgets\Core;

use WPPB\Widgets\AbstractWidget;
use WPPB\Widgets\RenderContext;

/**
 * Renders a feature highlight block combining a curated icon, heading, and description.
 *
 * @since 0.1.0
 */
final class IconBoxWidget extends AbstractWidget {

	/**
	 * Allowed heading tags inside Icon Box (per MVP scope `h2`-`h6`).
	 *
	 * @since 0.1.0
	 * @var array<int, string>
	 */
	public const ALLOWED_HEADING_TAGS = array( 'h2', 'h3', 'h4', 'h5', 'h6' );

	/**
	 * Allowed Icon Box layout orientations.
	 *
	 * @since 0.1.0
	 * @var array<int, string>
	 */
	private const ALLOWED_LAYOUTS = array( 'top', 'left', 'right' );

	/**
	 * {@inheritDoc}
	 */
	public function get_type(): string {
		return 'icon-box';
	}

	/**
	 * {@inheritDoc}
	 */
	public function get_label(): string {
		return function_exists( '__' ) ? __( 'Icon Box', 'wp-page-builder' ) : 'Icon Box';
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
		return 'sparkles';
	}

	/**
	 * {@inheritDoc}
	 */
	public function get_inner_style_selector(): string {
		return '.wppb-icon-box';
	}

	/**
	 * {@inheritDoc}
	 */
	public function get_content_schema(): array {
		return array(
			'iconName'    => array(
				'type'    => 'icon',
				'label'   => function_exists( '__' ) ? __( 'Icon', 'wp-page-builder' ) : 'Icon',
				'default' => 'sparkles',
			),
			'heading'     => array(
				'type'      => 'text',
				'label'     => function_exists( '__' ) ? __( 'Heading', 'wp-page-builder' ) : 'Heading',
				'default'   => function_exists( '__' ) ? __( 'Feature Title', 'wp-page-builder' ) : 'Feature Title',
				'maxLength' => 160,
			),
			'headingTag'  => array(
				'type'    => 'select',
				'label'   => function_exists( '__' ) ? __( 'Heading Tag', 'wp-page-builder' ) : 'Heading Tag',
				'default' => 'h3',
				'options' => array(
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
			'description' => array(
				'type'      => 'textarea',
				'label'     => function_exists( '__' ) ? __( 'Description', 'wp-page-builder' ) : 'Description',
				'default'   => function_exists( '__' ) ? __( 'Summarize the benefit in one or two crisp sentences.', 'wp-page-builder' ) : 'Summarize the benefit in one or two crisp sentences.',
				'maxLength' => 800,
			),
			'layout'      => array(
				'type'    => 'select',
				'label'   => function_exists( '__' ) ? __( 'Icon Position', 'wp-page-builder' ) : 'Icon Position',
				'default' => 'top',
				'options' => array(
					array(
						'value' => 'top',
						'label' => 'Top',
					),
					array(
						'value' => 'left',
						'label' => 'Left',
					),
					array(
						'value' => 'right',
						'label' => 'Right',
					),
				),
			),
			'link'        => array(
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
		return array( 'sizing', 'typography', 'colors', 'background', 'spacing', 'border' );
	}

	/**
	 * {@inheritDoc}
	 */
	public function render( array $element, string $children_html, RenderContext $context ): string {
		$content     = $this->get_content( $element );
		$icon_name   = is_string( $content['iconName'] ?? null ) ? $content['iconName'] : 'sparkles';
		$heading     = $this->esc_text( $content['heading'] ?? '' );
		$heading_tag = $this->sanitize_tag( $content['headingTag'] ?? 'h3', self::ALLOWED_HEADING_TAGS, 'h3' );
		$description = $this->esc_text( $content['description'] ?? '' );
		$layout      = $this->sanitize_tag( $content['layout'] ?? 'top', self::ALLOWED_LAYOUTS, 'top' );
		$link        = $this->sanitize_link( $content['link'] ?? array() );

		$svg = $context->icons->get_svg( $icon_name, 28, 'wppb-icon-svg' );

		$heading_html = '' !== $heading
			? sprintf( '<%1$s class="wppb-icon-box-heading">%2$s</%1$s>', $heading_tag, $heading )
			: '';
		$desc_html    = '' !== $description
			? sprintf( '<p class="wppb-icon-box-text">%s</p>', $description )
			: '';

		$inner = sprintf(
			'%1$s<div class="wppb-icon-box-body">%2$s%3$s</div>',
			'' !== $svg ? '<div class="wppb-icon-box-media">' . $svg . '</div>' : '',
			$heading_html,
			$desc_html
		);

		$wrapped = $this->wrap_with_link( $inner, $link, 'wppb-icon-box-link' );

		return sprintf(
			'<div class="wppb-icon-box wppb-icon-box--%1$s">%2$s</div>',
			$this->esc_attribute( $layout ),
			$wrapped
		);
	}
}
