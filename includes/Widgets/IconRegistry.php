<?php
/**
 * Curated ISC-licensed SVG icon registry (ADR-007).
 *
 * Arbitrary SVG uploads are intentionally disallowed in MVP to eliminate
 * Stored XSS risks from inline scripts, foreignObject, or event handlers.
 * All SVG geometry below is extracted from Lucide (ISC license).
 *
 * @package WPPB
 */

declare(strict_types=1);

namespace WPPB\Widgets;

/**
 * Provides safe allowlisted SVG icons by ID for Button, Icon, and Icon Box widgets.
 *
 * @since 0.1.0
 */
final class IconRegistry {

	/**
	 * Static allowlist of curated Lucide icon definitions (24x24 viewBox).
	 *
	 * @since 0.1.0
	 * @var array<string, array{label: string, paths: string}>
	 */
	private const ICONS = array(
		'arrow-right'     => array(
			'label' => 'Arrow Right',
			'paths' => '<path d="M5 12h14" /><path d="m12 5 7 7-7 7" />',
		),
		'arrow-left'      => array(
			'label' => 'Arrow Left',
			'paths' => '<path d="m12 19-7-7 7-7" /><path d="M19 12H5" />',
		),
		'check'           => array(
			'label' => 'Check',
			'paths' => '<path d="M20 6 9 17l-5-5" />',
		),
		'circle-check'    => array(
			'label' => 'Check Circle',
			'paths' => '<circle cx="12" cy="12" r="10" /><path d="m16 9-5.5 5.5L8 12" />',
		),
		'star'            => array(
			'label' => 'Star',
			'paths' => '<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z" />',
		),
		'heart'           => array(
			'label' => 'Heart',
			'paths' => '<path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5" />',
		),
		'zap'             => array(
			'label' => 'Lightning',
			'paths' => '<path d="M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z" />',
		),
		'shield'          => array(
			'label' => 'Shield',
			'paths' => '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />',
		),
		'globe'           => array(
			'label' => 'Globe',
			'paths' => '<circle cx="12" cy="12" r="10" /><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" /><path d="M2 12h20" />',
		),
		'mail'            => array(
			'label' => 'Mail',
			'paths' => '<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" /><rect x="2" y="4" width="20" height="16" rx="2" />',
		),
		'phone'           => array(
			'label' => 'Phone',
			'paths' => '<path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" />',
		),
		'map-pin'         => array(
			'label' => 'Location',
			'paths' => '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" /><circle cx="12" cy="10" r="3" />',
		),
		'clock'           => array(
			'label' => 'Clock',
			'paths' => '<circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" />',
		),
		'calendar'        => array(
			'label' => 'Calendar',
			'paths' => '<path d="M8 2v3" /><path d="M16 2v3" /><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18" />',
		),
		'play'            => array(
			'label' => 'Play',
			'paths' => '<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" />',
		),
		'image'           => array(
			'label' => 'Image',
			'paths' => '<rect width="18" height="18" x="3" y="3" rx="2" ry="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />',
		),
		'video'           => array(
			'label' => 'Video',
			'paths' => '<path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5" /><rect x="2" y="6" width="14" height="12" rx="2" />',
		),
		'file-text'       => array(
			'label' => 'Document',
			'paths' => '<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" /><path d="M14 2v5a1 1 0 0 0 1 1h5" /><path d="M10 9H8" /><path d="M16 13H8" /><path d="M16 17H8" />',
		),
		'settings'        => array(
			'label' => 'Settings',
			'paths' => '<path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915" /><circle cx="12" cy="12" r="3" />',
		),
		'layers'          => array(
			'label' => 'Layers',
			'paths' => '<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z" /><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" /><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17" />',
		),
		'layout-template' => array(
			'label' => 'Layout',
			'paths' => '<rect width="18" height="7" x="3" y="3" rx="1" /><rect width="9" height="7" x="3" y="14" rx="1" /><rect width="5" height="7" x="16" y="14" rx="1" />',
		),
		'rocket'          => array(
			'label' => 'Rocket',
			'paths' => '<path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" /><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09" /><path d="M9 12a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.4 22.4 0 0 1-4 2z" /><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 .05 5 .05" />',
		),
		'award'           => array(
			'label' => 'Award',
			'paths' => '<path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526" /><circle cx="12" cy="8" r="6" />',
		),
		'sparkles'        => array(
			'label' => 'Sparkles',
			'paths' => '<path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z" /><path d="M20 2v4" /><path d="M22 4h-4" /><circle cx="4" cy="20" r="2" />',
		),
	);

	/**
	 * Check whether an icon ID exists in the curated allowlist.
	 *
	 * @since 0.1.0
	 *
	 * @param string $name Icon identifier.
	 * @return bool
	 */
	public function has( string $name ): bool {
		return isset( self::ICONS[ $name ] );
	}

	/**
	 * Return all allowed icon IDs.
	 *
	 * @since 0.1.0
	 *
	 * @return array<int, string>
	 */
	public function get_ids(): array {
		return array_keys( self::ICONS );
	}

	/**
	 * Return icon definitions serialized for the editor icon picker.
	 *
	 * @since 0.1.0
	 *
	 * @return array<string, array{label: string, paths: string}>
	 */
	public function get_all(): array {
		return self::ICONS;
	}

	/**
	 * Render a safe inline SVG element for a curated icon ID.
	 *
	 * Returns an empty string for any unrecognized icon ID (strict allowlist).
	 *
	 * @since 0.1.0
	 *
	 * @param string $name        Curated icon ID.
	 * @param int    $size        Width/height in pixels (bounded to 8..256).
	 * @param string $extra_class Optional CSS class attribute.
	 * @param string $aria_label  Optional accessible label; empty renders decorative `aria-hidden="true"`.
	 * @return string Escaped inline SVG markup, or empty string when unrecognized.
	 */
	public function get_svg(
		string $name,
		int $size = 24,
		string $extra_class = '',
		string $aria_label = ''
	): string {
		if ( ! $this->has( $name ) ) {
			return '';
		}

		$clamped_size = max( 8, min( 256, $size ) );
		$class_attr   = '' !== $extra_class
			? ' class="' . self::escape_attr( $extra_class ) . '"'
			: '';

		$a11y_attr = '' !== trim( $aria_label )
			? ' role="img" aria-label="' . self::escape_attr( trim( $aria_label ) ) . '"'
			: ' aria-hidden="true"';

		return sprintf(
			'<svg xmlns="http://www.w3.org/2000/svg" width="%1$d" height="%1$d" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"%2$s%3$s>%4$s</svg>',
			$clamped_size,
			$class_attr,
			$a11y_attr,
			self::ICONS[ $name ]['paths']
		);
	}

	/**
	 * Escape an HTML attribute with WordPress helper when loaded.
	 *
	 * @since 0.1.0
	 *
	 * @param string $value Raw attribute value.
	 * @return string
	 */
	private static function escape_attr( string $value ): string {
		if ( function_exists( 'esc_attr' ) ) {
			return esc_attr( $value );
		}

		return htmlspecialchars( $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8' );
	}
}
