<?php
/**
 * Video core widget (allowlisted YouTube/Vimeo embeds or local MP4/WebM media).
 *
 * @package WPPB
 */

declare(strict_types=1);

namespace WPPB\Widgets\Core;

use WPPB\Widgets\AbstractWidget;
use WPPB\Widgets\RenderContext;

/**
 * Renders privacy-safe YouTube/Vimeo embeds or hosted WordPress video files.
 *
 * @since 0.1.0
 */
final class VideoWidget extends AbstractWidget {

	/**
	 * Allowed video source types.
	 *
	 * @since 0.1.0
	 * @var array<int, string>
	 */
	private const ALLOWED_SOURCES = array( 'youtube', 'vimeo', 'media' );

	/**
	 * Allowed aspect ratio values.
	 *
	 * @since 0.1.0
	 * @var array<int, string>
	 */
	private const ALLOWED_RATIOS = array(
		'16:9' => '16 / 9',
		'4:3'  => '4 / 3',
		'1:1'  => '1 / 1',
		'9:16' => '9 / 16',
	);

	/**
	 * {@inheritDoc}
	 */
	public function get_type(): string {
		return 'video';
	}

	/**
	 * {@inheritDoc}
	 */
	public function get_label(): string {
		return function_exists( '__' ) ? __( 'Video', 'wp-page-builder' ) : 'Video';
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
		return 'video';
	}

	/**
	 * {@inheritDoc}
	 */
	public function get_inner_style_selector(): string {
		return '.wppb-video-frame';
	}

	/**
	 * {@inheritDoc}
	 */
	public function get_content_schema(): array {
		return array(
			'sourceType'   => array(
				'type'    => 'select',
				'label'   => function_exists( '__' ) ? __( 'Source', 'wp-page-builder' ) : 'Source',
				'default' => 'youtube',
				'options' => array(
					array(
						'value' => 'youtube',
						'label' => 'YouTube',
					),
					array(
						'value' => 'vimeo',
						'label' => 'Vimeo',
					),
					array(
						'value' => 'media',
						'label' => function_exists( '__' ) ? __( 'Media Library (MP4/WebM)', 'wp-page-builder' ) : 'Media Library (MP4/WebM)',
					),
				),
			),
			'url'          => array(
				'type'           => 'url',
				'label'          => function_exists( '__' ) ? __( 'Video URL', 'wp-page-builder' ) : 'Video URL',
				'default'        => '',
				'allowedSchemes' => array( 'http', 'https' ),
			),
			'attachmentId' => array(
				'type'       => 'media',
				'label'      => function_exists( '__' ) ? __( 'Video File', 'wp-page-builder' ) : 'Video File',
				'default'    => 0,
				'mediaTypes' => array( 'video' ),
			),
			'title'        => array(
				'type'      => 'text',
				'label'     => function_exists( '__' ) ? __( 'Accessible Title', 'wp-page-builder' ) : 'Accessible Title',
				'default'   => function_exists( '__' ) ? __( 'Embedded video', 'wp-page-builder' ) : 'Embedded video',
				'maxLength' => 160,
			),
			'aspectRatio'  => array(
				'type'    => 'select',
				'label'   => function_exists( '__' ) ? __( 'Aspect Ratio', 'wp-page-builder' ) : 'Aspect Ratio',
				'default' => '16:9',
				'options' => array(
					array(
						'value' => '16:9',
						'label' => '16:9',
					),
					array(
						'value' => '4:3',
						'label' => '4:3',
					),
					array(
						'value' => '1:1',
						'label' => '1:1',
					),
					array(
						'value' => '9:16',
						'label' => '9:16',
					),
				),
			),
			'controls'     => array(
				'type'    => 'toggle',
				'label'   => function_exists( '__' ) ? __( 'Show Controls', 'wp-page-builder' ) : 'Show Controls',
				'default' => true,
			),
			'muted'        => array(
				'type'    => 'toggle',
				'label'   => function_exists( '__' ) ? __( 'Muted', 'wp-page-builder' ) : 'Muted',
				'default' => false,
			),
			'loop'         => array(
				'type'    => 'toggle',
				'label'   => function_exists( '__' ) ? __( 'Loop', 'wp-page-builder' ) : 'Loop',
				'default' => false,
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
		$content      = $this->get_content( $element );
		$source_type  = $this->sanitize_tag( $content['sourceType'] ?? 'youtube', self::ALLOWED_SOURCES, 'youtube' );
		$ratio_key    = is_string( $content['aspectRatio'] ?? null ) ? $content['aspectRatio'] : '16:9';
		$aspect_css   = self::ALLOWED_RATIOS[ $ratio_key ] ?? '16 / 9';
		$title        = $this->esc_attribute( $content['title'] ?? 'Embedded video' );
		$controls     = ! empty( $content['controls'] );
		$muted        = ! empty( $content['muted'] );
		$loop         = ! empty( $content['loop'] );
		$raw_url      = is_string( $content['url'] ?? null ) ? $content['url'] : '';
		$frame_style  = $this->esc_attribute( 'aspect-ratio:' . $aspect_css . ';width:100%;overflow:hidden;' );

		if ( 'media' === $source_type ) {
			$attachment_id = isset( $content['attachmentId'] ) ? abs( (int) $content['attachmentId'] ) : 0;
			$video_url     = '';

			if ( $attachment_id > 0 && function_exists( 'wp_get_attachment_url' ) && function_exists( 'get_post_mime_type' ) ) {
				$mime = get_post_mime_type( $attachment_id );
				if ( is_string( $mime ) && in_array( $mime, array( 'video/mp4', 'video/webm' ), true ) ) {
					$resolved = wp_get_attachment_url( $attachment_id );
					if ( is_string( $resolved ) ) {
						$video_url = self::sanitize_url( $resolved, array( 'http', 'https' ) );
					}
				}
			}

			if ( '' === $video_url ) {
				$candidate = self::sanitize_url( $raw_url, array( 'http', 'https' ) );
				if ( '' !== $candidate && preg_match( '/\.(?:mp4|webm)(?:$|[?#])/i', $candidate ) ) {
					$video_url = $candidate;
				}
			}

			if ( '' === $video_url ) {
				return '';
			}

			$flags = array();
			if ( $controls ) {
				$flags[] = 'controls';
			}
			if ( $muted ) {
				$flags[] = 'muted';
			}
			if ( $loop ) {
				$flags[] = 'loop';
			}
			$flags[] = 'playsinline';

			return sprintf(
				'<div class="wppb-video"><video class="wppb-video-frame" src="%1$s" title="%2$s" style="%3$s" %4$s></video></div>',
				$video_url,
				$title,
				$frame_style,
				implode( ' ', $flags )
			);
		}

		$embed_url = self::parse_video_embed_url( $raw_url, $source_type );
		if ( '' === $embed_url ) {
			return '';
		}

		$params = array();
		if ( 'youtube' === $source_type ) {
			$params['controls'] = $controls ? '1' : '0';
			if ( $muted ) {
				$params['mute'] = '1';
			}
			if ( $loop ) {
				$params['loop'] = '1';
			}
		} elseif ( 'vimeo' === $source_type ) {
			if ( $muted ) {
				$params['muted'] = '1';
			}
			if ( $loop ) {
				$params['loop'] = '1';
			}
		}

		$final_src = empty( $params )
			? $embed_url
			: $embed_url . '?' . http_build_query( $params );

		return sprintf(
			'<div class="wppb-video"><iframe class="wppb-video-frame" src="%1$s" title="%2$s" style="%3$sborder:0;" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>',
			$this->esc_attribute( $final_src ),
			$title,
			$frame_style
		);
	}
}
