<?php
/**
 * Spacer core widget.
 *
 * @package WPPB
 */

declare(strict_types=1);

namespace WPPB\Widgets\Core;

use WPPB\Widgets\AbstractWidget;
use WPPB\Widgets\RenderContext;

/**
 * Renders decorative vertical breathing room.
 *
 * @since 0.1.0
 */
final class SpacerWidget extends AbstractWidget {

	/**
	 * Allowed height units for spacers.
	 *
	 * @since 0.1.0
	 * @var array<int, string>
	 */
	private const ALLOWED_UNITS = array( 'px', 'rem', 'vh' );

	/**
	 * {@inheritDoc}
	 */
	public function get_type(): string {
		return 'spacer';
	}

	/**
	 * {@inheritDoc}
	 */
	public function get_label(): string {
		return function_exists( '__' ) ? __( 'Spacer', 'wp-page-builder' ) : 'Spacer';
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
		return '.wppb-spacer';
	}

	/**
	 * {@inheritDoc}
	 */
	public function get_content_schema(): array {
		return array(
			'height' => array(
				'type'       => 'dimension',
				'label'      => function_exists( '__' ) ? __( 'Height', 'wp-page-builder' ) : 'Height',
				'default'    => array(
					'value' => 40,
					'unit'  => 'px',
				),
				'min'        => 0,
				'max'        => 600,
				'units'      => self::ALLOWED_UNITS,
				'responsive' => true,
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
		$content = $this->get_content( $element );
		$height  = $this->sanitize_dimension( $content['height'] ?? null, self::ALLOWED_UNITS, 40.0, 'px', 0.0, 600.0 );

		return sprintf(
			'<div class="wppb-spacer" aria-hidden="true" style="%s"></div>',
			$this->esc_attribute( 'height:' . $height . ';' )
		);
	}
}
