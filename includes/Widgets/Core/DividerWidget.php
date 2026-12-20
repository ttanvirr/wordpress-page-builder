<?php
/**
 * Divider core widget.
 *
 * @package WPPB
 */

declare(strict_types=1);

namespace WPPB\Widgets\Core;

use WPPB\Widgets\AbstractWidget;
use WPPB\Widgets\RenderContext;

/**
 * Renders a semantic horizontal rule separator (`<hr>`).
 *
 * @since 0.1.0
 */
final class DividerWidget extends AbstractWidget {

	/**
	 * Allowed CSS border-top line styles.
	 *
	 * @since 0.1.0
	 * @var array<int, string>
	 */
	private const ALLOWED_LINE_STYLES = array( 'solid', 'dashed', 'dotted' );

	/**
	 * Allowed horizontal alignments.
	 *
	 * @since 0.1.0
	 * @var array<int, string>
	 */
	private const ALLOWED_ALIGNMENTS = array( 'left', 'center', 'right' );

	/**
	 * {@inheritDoc}
	 */
	public function get_type(): string {
		return 'divider';
	}

	/**
	 * {@inheritDoc}
	 */
	public function get_label(): string {
		return function_exists( '__' ) ? __( 'Divider', 'wp-page-builder' ) : 'Divider';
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
		return 'layers';
	}

	/**
	 * {@inheritDoc}
	 */
	public function get_inner_style_selector(): string {
		return '.wppb-divider-line';
	}

	/**
	 * {@inheritDoc}
	 */
	public function get_content_schema(): array {
		return array(
			'lineStyle' => array(
				'type'    => 'select',
				'label'   => function_exists( '__' ) ? __( 'Style', 'wp-page-builder' ) : 'Style',
				'default' => 'solid',
				'options' => array(
					array(
						'value' => 'solid',
						'label' => 'Solid',
					),
					array(
						'value' => 'dashed',
						'label' => 'Dashed',
					),
					array(
						'value' => 'dotted',
						'label' => 'Dotted',
					),
				),
			),
			'thickness' => array(
				'type'    => 'dimension',
				'label'   => function_exists( '__' ) ? __( 'Thickness', 'wp-page-builder' ) : 'Thickness',
				'default' => array(
					'value' => 1,
					'unit'  => 'px',
				),
				'min'     => 1,
				'max'     => 20,
				'units'   => array( 'px' ),
			),
			'width'     => array(
				'type'    => 'dimension',
				'label'   => function_exists( '__' ) ? __( 'Width', 'wp-page-builder' ) : 'Width',
				'default' => array(
					'value' => 100,
					'unit'  => '%',
				),
				'min'     => 5,
				'max'     => 100,
				'units'   => array( '%', 'px' ),
			),
			'alignment' => array(
				'type'    => 'select',
				'label'   => function_exists( '__' ) ? __( 'Alignment', 'wp-page-builder' ) : 'Alignment',
				'default' => 'left',
				'options' => array(
					array(
						'value' => 'left',
						'label' => 'Left',
					),
					array(
						'value' => 'center',
						'label' => 'Center',
					),
					array(
						'value' => 'right',
						'label' => 'Right',
					),
				),
			),
			'color'     => array(
				'type'    => 'color',
				'label'   => function_exists( '__' ) ? __( 'Color', 'wp-page-builder' ) : 'Color',
				'default' => '#cbd5e1',
			),
		);
	}

	/**
	 * {@inheritDoc}
	 */
	public function get_style_supports(): array {
		return array( 'sizing', 'spacing' );
	}

	/**
	 * {@inheritDoc}
	 */
	public function render( array $element, string $children_html, RenderContext $context ): string {
		$content    = $this->get_content( $element );
		$line_style = $this->sanitize_tag( $content['lineStyle'] ?? 'solid', self::ALLOWED_LINE_STYLES, 'solid' );
		$alignment  = $this->sanitize_tag( $content['alignment'] ?? 'left', self::ALLOWED_ALIGNMENTS, 'left' );
		$thickness  = $this->sanitize_dimension( $content['thickness'] ?? null, array( 'px' ), 1.0, 'px', 1.0, 20.0 );
		$width      = $this->sanitize_dimension( $content['width'] ?? null, array( '%', 'px' ), 100.0, '%', 5.0, 1200.0 );
		$color      = $this->sanitize_color( $content['color'] ?? '#cbd5e1' );
		if ( '' === $color ) {
			$color = '#cbd5e1';
		}

		$margin = match ( $alignment ) {
			'center' => '0 auto',
			'right'  => '0 0 0 auto',
			default  => '0 auto 0 0',
		};

		$style = sprintf(
			'border-top:%s %s %s;width:%s;margin:%s;',
			$thickness,
			$line_style,
			$color,
			$width,
			$margin
		);

		return sprintf(
			'<div class="wppb-divider"><hr class="wppb-divider-line" style="%s" /></div>',
			$this->esc_attribute( $style )
		);
	}
}
