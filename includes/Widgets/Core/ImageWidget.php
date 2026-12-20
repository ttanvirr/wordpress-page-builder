<?php
/**
 * Image core widget.
 *
 * @package WPPB
 */

declare(strict_types=1);

namespace WPPB\Widgets\Core;

use WPPB\Widgets\AbstractWidget;
use WPPB\Widgets\RenderContext;

/**
 * Renders responsive media images with strict URL scheme validation and `alt` attribute.
 *
 * @since 0.1.0
 */
final class ImageWidget extends AbstractWidget {

	/**
	 * Allowed CSS `object-fit` modes.
	 *
	 * @since 0.1.0
	 * @var array<int, string>
	 */
	private const ALLOWED_OBJECT_FIT = array( 'cover', 'contain', 'fill', 'none' );

	/**
	 * {@inheritDoc}
	 */
	public function get_type(): string {
		return 'image';
	}

	/**
	 * {@inheritDoc}
	 */
	public function get_label(): string {
		return function_exists( '__' ) ? __( 'Image', 'wp-page-builder' ) : 'Image';
	}

	/**
	 * {@inheritDoc}
	 */
	public function get_category(): string {
		return 'media';
	}

	/**
	 * {@inheritDoc}
	 */
	public function get_icon(): string {
		return 'image';
	}

	/**
	 * {@inheritDoc}
	 */
	public function get_inner_style_selector(): string {
		return '.wppb-image-img';
	}

	/**
	 * {@inheritDoc}
	 */
	public function get_content_schema(): array {
		return array(
			'attachmentId' => array(
				'type'       => 'media',
				'label'      => function_exists( '__' ) ? __( 'Image', 'wp-page-builder' ) : 'Image',
				'default'    => 0,
				'mediaTypes' => array( 'image' ),
			),
			'url'          => array(
				'type'           => 'url',
				'label'          => function_exists( '__' ) ? __( 'Image URL', 'wp-page-builder' ) : 'Image URL',
				'default'        => '',
				'allowedSchemes' => array( 'http', 'https' ),
			),
			'alt'          => array(
				'type'      => 'text',
				'label'     => function_exists( '__' ) ? __( 'Alt Text', 'wp-page-builder' ) : 'Alt Text',
				'default'   => '',
				'maxLength' => 300,
			),
			'caption'      => array(
				'type'      => 'text',
				'label'     => function_exists( '__' ) ? __( 'Caption', 'wp-page-builder' ) : 'Caption',
				'default'   => '',
				'maxLength' => 300,
			),
			'objectFit'    => array(
				'type'    => 'select',
				'label'   => function_exists( '__' ) ? __( 'Object Fit', 'wp-page-builder' ) : 'Object Fit',
				'default' => 'cover',
				'options' => array(
					array(
						'value' => 'cover',
						'label' => 'Cover',
					),
					array(
						'value' => 'contain',
						'label' => 'Contain',
					),
					array(
						'value' => 'fill',
						'label' => 'Fill',
					),
					array(
						'value' => 'none',
						'label' => 'None',
					),
				),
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
		);
	}

	/**
	 * {@inheritDoc}
	 */
	public function get_style_supports(): array {
		return array( 'sizing', 'spacing', 'border' );
	}

	/**
	 * {@inheritDoc}
	 */
	public function render( array $element, string $children_html, RenderContext $context ): string {
		$content       = $this->get_content( $element );
		$attachment_id = isset( $content['attachmentId'] ) ? abs( (int) $content['attachmentId'] ) : 0;
		$src           = '';

		if ( $attachment_id > 0 && function_exists( 'wp_get_attachment_image_url' ) ) {
			$resolved = wp_get_attachment_image_url( $attachment_id, 'large' );
			if ( is_string( $resolved ) ) {
				$src = self::sanitize_url( $resolved, array( 'http', 'https' ) );
			}
		}

		if ( '' === $src ) {
			$src = self::sanitize_url( $content['url'] ?? '', array( 'http', 'https' ) );
		}

		if ( '' === $src ) {
			return '';
		}

		$alt        = $this->esc_attribute( $content['alt'] ?? '' );
		$caption    = is_string( $content['caption'] ?? null ) ? trim( $content['caption'] ) : '';
		$object_fit = $this->sanitize_tag( $content['objectFit'] ?? 'cover', self::ALLOWED_OBJECT_FIT, 'cover' );
		$link       = $this->sanitize_link( $content['link'] ?? array() );

		$img_html = sprintf(
			'<img class="wppb-image-img" src="%1$s" alt="%2$s" loading="lazy" style="%3$s" />',
			$src,
			$alt,
			$this->esc_attribute( 'object-fit:' . $object_fit . ';' )
		);

		$media_html = $this->wrap_with_link( $img_html, $link, 'wppb-image-link' );

		if ( '' !== $caption ) {
			return sprintf(
				'<figure class="wppb-image">%1$s<figcaption class="wppb-image-caption">%2$s</figcaption></figure>',
				$media_html,
				$this->esc_text( $caption )
			);
		}

		return sprintf( '<div class="wppb-image">%s</div>', $media_html );
	}
}
