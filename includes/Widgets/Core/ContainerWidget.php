<?php
/**
 * Flexbox Container layout element.
 *
 * @package WPPB
 */

declare(strict_types=1);

namespace WPPB\Widgets\Core;

use WPPB\Widgets\AbstractWidget;
use WPPB\Widgets\RenderContext;

/**
 * Nestable flexbox wrapper element supporting semantic HTML sectioning tags.
 *
 * @since 0.1.0
 */
final class ContainerWidget extends AbstractWidget {

	/**
	 * Allowed semantic HTML tags for containers.
	 *
	 * @since 0.1.0
	 * @var array<int, string>
	 */
	public const ALLOWED_TAGS = array( 'div', 'section', 'article', 'header', 'footer', 'main' );

	/**
	 * {@inheritDoc}
	 */
	public function get_type(): string {
		return 'container';
	}

	/**
	 * {@inheritDoc}
	 */
	public function get_label(): string {
		return function_exists( '__' ) ? __( 'Container', 'wp-page-builder' ) : 'Container';
	}

	/**
	 * {@inheritDoc}
	 */
	public function get_category(): string {
		return 'layout';
	}

	/**
	 * {@inheritDoc}
	 */
	public function get_icon(): string {
		return 'layout-template';
	}

	/**
	 * {@inheritDoc}
	 */
	public function supports_children(): bool {
		return true;
	}

	/**
	 * {@inheritDoc}
	 */
	public function get_content_schema(): array {
		return array(
			'htmlTag' => array(
				'type'    => 'select',
				'label'   => function_exists( '__' ) ? __( 'HTML Tag', 'wp-page-builder' ) : 'HTML Tag',
				'default' => 'div',
				'options' => array(
					array(
						'value' => 'div',
						'label' => 'div',
					),
					array(
						'value' => 'section',
						'label' => 'section',
					),
					array(
						'value' => 'article',
						'label' => 'article',
					),
					array(
						'value' => 'header',
						'label' => 'header',
					),
					array(
						'value' => 'footer',
						'label' => 'footer',
					),
					array(
						'value' => 'main',
						'label' => 'main',
					),
				),
			),
		);
	}

	/**
	 * {@inheritDoc}
	 */
	public function get_style_supports(): array {
		return array( 'layout', 'sizing', 'colors', 'background', 'spacing', 'border' );
	}

	/**
	 * {@inheritDoc}
	 */
	public function render( array $element, string $children_html, RenderContext $context ): string {
		$content = $this->get_content( $element );
		$tag     = $this->sanitize_tag( $content['htmlTag'] ?? 'div', self::ALLOWED_TAGS, 'div' );

		return sprintf(
			'<%1$s class="wppb-container">%2$s</%1$s>',
			$tag,
			$children_html
		);
	}
}
