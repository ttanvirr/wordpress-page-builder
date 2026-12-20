<?php
/**
 * Unit tests for IconRegistry, WidgetRegistry, and core MVP widgets.
 *
 * @package WPPB
 */

declare(strict_types=1);

namespace WPPB\Tests\Unit;

use PHPUnit\Framework\TestCase;
use WPPB\Widgets\AbstractWidget;
use WPPB\Widgets\IconRegistry;
use WPPB\Widgets\RenderContext;
use WPPB\Widgets\WidgetRegistry;

/**
 * Verifies widget registration, extensibility, icon allowlisting, and escaping.
 *
 * @since 0.1.0
 */
final class WidgetRegistryTest extends TestCase {

	/**
	 * Ensure core registry registers container plus all 9 MVP widgets.
	 *
	 * @return void
	 */
	public function test_registers_container_and_all_nine_mvp_widgets(): void {
		$registry = new WidgetRegistry();
		$registry->register_core_widgets();

		$expected = array(
			'container',
			'heading',
			'text',
			'button',
			'divider',
			'spacer',
			'icon',
			'icon-box',
			'image',
			'video',
		);

		foreach ( $expected as $type ) {
			$this->assertTrue( $registry->has( $type ), "Missing widget: {$type}" );
		}

		$this->assertCount( 10, $registry->all() );
		$this->assertCount( 10, $registry->get_schemas() );
		$this->assertTrue( $registry->get( 'container' )?->supports_children() );
		$this->assertFalse( $registry->get( 'heading' )?->supports_children() );
	}

	/**
	 * Ensure a custom 10th widget can be registered solely through the registry API.
	 *
	 * @return void
	 */
	public function test_supports_registering_custom_widget_without_core_changes(): void {
		$registry = new WidgetRegistry();
		$registry->register_core_widgets();

		$custom = new class() extends AbstractWidget {
			public function get_type(): string {
				return 'callout-banner';
			}

			public function get_label(): string {
				return 'Callout Banner';
			}

			public function get_category(): string {
				return 'basic';
			}

			public function get_icon(): string {
				return 'sparkles';
			}

			public function get_content_schema(): array {
				return array(
					'message' => array(
						'type'    => 'text',
						'label'   => 'Message',
						'default' => 'Hello',
					),
				);
			}

			public function get_style_supports(): array {
				return array( 'colors', 'spacing' );
			}

			public function render( array $element, string $children_html, RenderContext $context ): string {
				$content = $this->get_content( $element );
				return '<div class="wppb-callout">' . $this->esc_text( $content['message'] ?? '' ) . '</div>';
			}
		};

		$this->assertTrue( $registry->register( $custom ) );
		$this->assertTrue( $registry->has( 'callout-banner' ) );
		$this->assertSame(
			array( 'message' => 'Hello' ),
			$registry->get( 'callout-banner' )?->get_default_content()
		);
	}

	/**
	 * Ensure invalid widget slugs are rejected.
	 *
	 * @return void
	 */
	public function test_rejects_invalid_widget_slug(): void {
		$registry = new WidgetRegistry();
		$invalid  = new class() extends AbstractWidget {
			public function get_type(): string {
				return 'Bad Slug!';
			}

			public function get_label(): string {
				return 'Bad';
			}

			public function get_category(): string {
				return 'basic';
			}

			public function get_icon(): string {
				return 'star';
			}

			public function get_content_schema(): array {
				return array();
			}

			public function get_style_supports(): array {
				return array();
			}

			public function render( array $element, string $children_html, RenderContext $context ): string {
				return '';
			}
		};

		$this->assertFalse( $registry->register( $invalid ) );
	}

	/**
	 * Ensure IconRegistry strictly allowlists curated icons and sets a11y attributes.
	 *
	 * @return void
	 */
	public function test_icon_registry_allowlist_and_accessibility(): void {
		$icons = new IconRegistry();

		$this->assertTrue( $icons->has( 'arrow-right' ) );
		$this->assertFalse( $icons->has( '<script>alert(1)</script>' ) );
		$this->assertSame( '', $icons->get_svg( 'unknown-icon' ) );

		$decorative = $icons->get_svg( 'star', 20, 'wppb-icon-svg' );
		$this->assertStringContainsString( 'aria-hidden="true"', $decorative );

		$labeled = $icons->get_svg( 'star', 24, 'wppb-icon-svg', 'Favorite' );
		$this->assertStringContainsString( 'role="img" aria-label="Favorite"', $labeled );
	}

	/**
	 * Ensure Heading and Button widgets escape XSS payloads and enforce safe URL schemes & rel.
	 *
	 * @return void
	 */
	public function test_widgets_escape_xss_and_reject_unsafe_urls(): void {
		$registry = new WidgetRegistry();
		$registry->register_core_widgets();
		$context = new RenderContext( 42, new IconRegistry() );

		$heading_html = $registry->get( 'heading' )?->render(
			array(
				'content' => array(
					'text' => '<script>alert(1)</script>Hello',
					'tag'  => 'script',
					'link' => array(
						'url'    => 'javascript:alert(1)',
						'newTab' => true,
					),
				),
			),
			'',
			$context
		);

		$this->assertIsString( $heading_html );
		$this->assertStringStartsWith( '<h2 class="wppb-heading">', $heading_html );
		$this->assertStringNotContainsString( '<script>', $heading_html );
		$this->assertStringNotContainsString( 'javascript:', $heading_html );

		$button_html = $registry->get( 'button' )?->render(
			array(
				'content' => array(
					'label'        => 'Go',
					'link'         => array(
						'url'      => 'https://example.com/start',
						'newTab'   => true,
						'nofollow' => true,
					),
					'iconName'     => 'arrow-right',
					'iconPosition' => 'end',
				),
			),
			'',
			$context
		);

		$this->assertIsString( $button_html );
		$this->assertStringContainsString( 'target="_blank"', $button_html );
		$this->assertStringContainsString( 'rel="noopener noreferrer nofollow"', $button_html );
	}

	/**
	 * Ensure VideoWidget parses canonical YouTube/Vimeo embeds and rejects untrusted hosts.
	 *
	 * @return void
	 */
	public function test_video_embed_url_allowlist(): void {
		$this->assertSame(
			'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ',
			AbstractWidget::parse_video_embed_url( 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'youtube' )
		);
		$this->assertSame(
			'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ',
			AbstractWidget::parse_video_embed_url( 'https://youtu.be/dQw4w9WgXcQ', 'youtube' )
		);
		$this->assertSame(
			'https://player.vimeo.com/video/123456789',
			AbstractWidget::parse_video_embed_url( 'https://vimeo.com/123456789', 'vimeo' )
		);
		$this->assertSame(
			'',
			AbstractWidget::parse_video_embed_url( 'https://evil.example/embed/dQw4w9WgXcQ', 'youtube' )
		);
		$this->assertSame(
			'',
			AbstractWidget::parse_video_embed_url( 'javascript:alert(1)', 'youtube' )
		);
	}
}
