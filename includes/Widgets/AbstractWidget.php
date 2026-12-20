<?php
/**
 * Shared base helpers for core and custom widgets.
 *
 * @package WPPB
 */

declare(strict_types=1);

namespace WPPB\Widgets;

/**
 * Provides schema default hydration and hardened escaping/sanitization utilities.
 *
 * @since 0.1.0
 */
abstract class AbstractWidget implements WidgetInterface {

	/**
	 * Strict allowed HTML tags for rich body copy (`text` widget, aligned with TipTap ADR-011).
	 *
	 * @since 0.1.0
	 * @var array<string, array<string, bool>>
	 */
	public const ALLOWED_RICH_TEXT_TAGS = array(
		'p'      => array(),
		'br'     => array(),
		'strong' => array(),
		'b'      => array(),
		'em'     => array(),
		'i'      => array(),
		'u'      => array(),
		'ul'     => array(),
		'ol'     => array(),
		'li'     => array(),
		'span'   => array(),
		'a'      => array(
			'href'   => true,
			'target' => true,
			'rel'    => true,
		),
	);

	/**
	 * Default inner style selector (wrapper-only).
	 *
	 * @since 0.1.0
	 *
	 * @return string
	 */
	public function get_inner_style_selector(): string {
		return '';
	}

	/**
	 * Default to leaf element (cannot contain children).
	 *
	 * @since 0.1.0
	 *
	 * @return bool
	 */
	public function supports_children(): bool {
		return false;
	}

	/**
	 * Hydrate default content values from the widget's declarative schema.
	 *
	 * @since 0.1.0
	 *
	 * @return array<string, mixed>
	 */
	public function get_default_content(): array {
		$defaults = array();
		foreach ( $this->get_content_schema() as $key => $field ) {
			if ( array_key_exists( 'default', $field ) ) {
				$defaults[ $key ] = $field['default'];
			}
		}

		return $defaults;
	}

	/**
	 * Merge untrusted element content onto widget defaults.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string, mixed> $element Element node array.
	 * @return array<string, mixed>
	 */
	protected function get_content( array $element ): array {
		$raw = $element['content'] ?? array();
		if ( ! is_array( $raw ) ) {
			return $this->get_default_content();
		}

		return array_merge( $this->get_default_content(), $raw );
	}

	/**
	 * Validate an HTML tag against a strict allowlist.
	 *
	 * @since 0.1.0
	 *
	 * @param mixed              $candidate Untrusted tag name.
	 * @param array<int, string> $allowed   Allowed literal HTML tag names.
	 * @param string             $fallback  Fallback tag name when invalid.
	 * @return string
	 */
	protected function sanitize_tag( mixed $candidate, array $allowed, string $fallback ): string {
		if ( is_string( $candidate ) && in_array( $candidate, $allowed, true ) ) {
			return $candidate;
		}

		return $fallback;
	}

	/**
	 * Escape plain text safely (uses WordPress `esc_html` when loaded).
	 *
	 * @since 0.1.0
	 *
	 * @param mixed $value Raw value.
	 * @return string
	 */
	protected function esc_text( mixed $value ): string {
		$text = is_scalar( $value ) ? (string) $value : '';
		if ( function_exists( 'esc_html' ) ) {
			return esc_html( $text );
		}

		return htmlspecialchars( $text, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8' );
	}

	/**
	 * Escape an HTML attribute safely (uses WordPress `esc_attr` when loaded).
	 *
	 * @since 0.1.0
	 *
	 * @param mixed $value Raw value.
	 * @return string
	 */
	protected function esc_attribute( mixed $value ): string {
		$attr = is_scalar( $value ) ? (string) $value : '';
		if ( function_exists( 'esc_attr' ) ) {
			return esc_attr( $attr );
		}

		return htmlspecialchars( $attr, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8' );
	}

	/**
	 * Validate and escape a URL against an explicit scheme allowlist.
	 *
	 * @since 0.1.0
	 *
	 * @param mixed              $raw_url Raw URL string.
	 * @param array<int, string> $schemes Allowed URL schemes (lowercase).
	 * @return string Safe escaped URL, or empty string if rejected.
	 */
	public static function sanitize_url(
		mixed $raw_url,
		array $schemes = array( 'http', 'https', 'mailto', 'tel' )
	): string {
		if ( ! is_string( $raw_url ) ) {
			return '';
		}

		$trimmed = trim( $raw_url );
		if ( '' === $trimmed ) {
			return '';
		}

		// Strip control characters and null bytes.
		$trimmed = (string) preg_replace( '/[\x00-\x1F\x7F]/', '', $trimmed );
		if ( '' === $trimmed ) {
			return '';
		}

		if ( preg_match( '/^([a-zA-Z][a-zA-Z0-9+.\-]*):/', $trimmed, $matches ) ) {
			$scheme = strtolower( $matches[1] );
			if ( ! in_array( $scheme, $schemes, true ) ) {
				return '';
			}
		} else {
			// Relative URLs are allowed only for navigation links (not media/embed-only checks).
			if ( ! in_array( 'http', $schemes, true ) || ! in_array( 'mailto', $schemes, true ) ) {
				return '';
			}
			if ( str_starts_with( $trimmed, '//' ) ) {
				return '';
			}
		}

		if ( function_exists( 'esc_url' ) ) {
			return esc_url( $trimmed, $schemes );
		}

		return htmlspecialchars( $trimmed, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8' );
	}

	/**
	 * Build a normalized link array (`url`, `newTab`, `nofollow`, `rel`).
	 *
	 * Automatically adds `noopener noreferrer` whenever `newTab` is enabled.
	 *
	 * @since 0.1.0
	 *
	 * @param mixed $raw_link Untrusted link field value.
	 * @return array{url: string, newTab: bool, nofollow: bool, rel: string}
	 */
	protected function sanitize_link( mixed $raw_link ): array {
		if ( ! is_array( $raw_link ) ) {
			return array(
				'url'      => '',
				'newTab'   => false,
				'nofollow' => false,
				'rel'      => '',
			);
		}

		$url      = self::sanitize_url( $raw_link['url'] ?? '' );
		$new_tab  = ! empty( $raw_link['newTab'] );
		$nofollow = ! empty( $raw_link['nofollow'] );

		$rel_parts = array();
		if ( $new_tab ) {
			$rel_parts[] = 'noopener';
			$rel_parts[] = 'noreferrer';
		}
		if ( $nofollow ) {
			$rel_parts[] = 'nofollow';
		}

		return array(
			'url'      => $url,
			'newTab'   => $new_tab,
			'nofollow' => $nofollow,
			'rel'      => implode( ' ', $rel_parts ),
		);
	}

	/**
	 * Sanitize rich HTML content to the strict MVP tag allowlist (`wp_kses` when WP is loaded).
	 *
	 * @since 0.1.0
	 *
	 * @param mixed $raw_html Untrusted rich HTML string.
	 * @return string Safe HTML fragment.
	 */
	protected function sanitize_rich_text( mixed $raw_html ): string {
		if ( ! is_string( $raw_html ) ) {
			return '';
		}

		if ( function_exists( 'wp_kses' ) ) {
			return wp_kses( $raw_html, self::ALLOWED_RICH_TEXT_TAGS );
		}

		// Minimal standalone fallback for pure PHPUnit execution without WordPress core.
		$allowed_tags_string = '<p><br><strong><b><em><i><u><ul><ol><li><span><a>';
		$stripped            = strip_tags( $raw_html, $allowed_tags_string );

		return (string) preg_replace( '/\s+on[a-z]+\s*=\s*(?:"[^"]*"|\'[^\']*\'|[^\s>]+)/i', '', $stripped );
	}

	/**
	 * Parse a YouTube or Vimeo URL into a canonical privacy-safe embed URL.
	 *
	 * Rejects all non-allowlisted hosts, schemes, and malformed IDs to prevent
	 * arbitrary iframe clickjacking/phishing embeds.
	 *
	 * @since 0.1.0
	 *
	 * @param string $raw_url     Untrusted video URL.
	 * @param string $source_type Expected source (`'youtube'` or `'vimeo'`).
	 * @return string Canonical embed URL, or empty string when invalid/disallowed.
	 */
	public static function parse_video_embed_url( string $raw_url, string $source_type ): string {
		$safe_url = self::sanitize_url( $raw_url, array( 'http', 'https' ) );
		if ( '' === $safe_url ) {
			return '';
		}

		$parts = parse_url( html_entity_decode( $safe_url, ENT_QUOTES, 'UTF-8' ) );
		if ( ! is_array( $parts ) || empty( $parts['host'] ) ) {
			return '';
		}

		$host  = strtolower( (string) $parts['host'] );
		$path  = isset( $parts['path'] ) ? (string) $parts['path'] : '';
		$query = isset( $parts['query'] ) ? (string) $parts['query'] : '';

		if ( 'youtube' === $source_type ) {
			$video_id = '';

			if ( in_array( $host, array( 'youtu.be', 'www.youtu.be' ), true ) ) {
				if ( preg_match( '#^/([A-Za-z0-9_-]{11})(?:$|[/?])#', $path, $matches ) ) {
					$video_id = $matches[1];
				}
			} elseif ( in_array( $host, array( 'youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com' ), true ) ) {
				parse_str( $query, $query_params );
				if ( isset( $query_params['v'] ) && is_string( $query_params['v'] ) && preg_match( '/^[A-Za-z0-9_-]{11}$/', $query_params['v'] ) ) {
					$video_id = $query_params['v'];
				} elseif ( preg_match( '#^/(?:embed|shorts|v)/([A-Za-z0-9_-]{11})(?:$|[/?])#', $path, $matches ) ) {
					$video_id = $matches[1];
				}
			}

			return '' !== $video_id
				? 'https://www.youtube-nocookie.com/embed/' . $video_id
				: '';
		}

		if ( 'vimeo' === $source_type ) {
			if ( in_array( $host, array( 'vimeo.com', 'www.vimeo.com', 'player.vimeo.com' ), true ) ) {
				if ( preg_match( '#/(?:video/)?(\d{5,15})(?:$|[/?])#', $path, $matches ) ) {
					return 'https://player.vimeo.com/video/' . $matches[1];
				}
			}
		}

		return '';
	}

	/**
	 * Sanitize a CSS color literal strictly for inline divider/icon defaults.
	 *
	 * @since 0.1.0
	 *
	 * @param mixed $raw_color Raw color string.
	 * @return string Valid color literal, or empty string when invalid.
	 */
	protected function sanitize_color( mixed $raw_color ): string {
		if ( ! is_string( $raw_color ) ) {
			return '';
		}

		$color = trim( $raw_color );
		if ( preg_match( '/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/', $color ) ) {
			return $color;
		}
		if ( preg_match( '/^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)$/', $color ) ) {
			return $color;
		}

		return '';
	}

	/**
	 * Wrap rendered inner HTML in an anchor tag when a valid link URL is present.
	 *
	 * @since 0.1.0
	 *
	 * @param string                                                       $inner_html Escaped inner HTML.
	 * @param array{url: string, newTab: bool, nofollow: bool, rel: string} $link      Sanitized link tuple.
	 * @param string                                                       $class_name Optional CSS class on the anchor.
	 * @return string
	 */
	protected function wrap_with_link( string $inner_html, array $link, string $class_name = '' ): string {
		if ( '' === $link['url'] ) {
			return $inner_html;
		}

		$attrs = array( 'href="' . $link['url'] . '"' );
		if ( '' !== $class_name ) {
			$attrs[] = 'class="' . $this->esc_attribute( $class_name ) . '"';
		}
		if ( $link['newTab'] ) {
			$attrs[] = 'target="_blank"';
		}
		if ( '' !== $link['rel'] ) {
			$attrs[] = 'rel="' . $this->esc_attribute( $link['rel'] ) . '"';
		}

		return '<a ' . implode( ' ', $attrs ) . '>' . $inner_html . '</a>';
	}

	/**
	 * Validate a structured numeric dimension `{ value, unit }`.
	 *
	 * @since 0.1.0
	 *
	 * @param mixed              $raw           Raw dimension value.
	 * @param array<int, string> $allowed_units Allowed CSS units.
	 * @param float              $default_value Default numeric value.
	 * @param string             $default_unit  Default unit literal.
	 * @param float              $min           Minimum numeric bound.
	 * @param float              $max           Maximum numeric bound.
	 * @return string Formatted safe CSS length (e.g., `'40px'`).
	 */
	protected function sanitize_dimension(
		mixed $raw,
		array $allowed_units,
		float $default_value,
		string $default_unit,
		float $min = 0.0,
		float $max = 2000.0
	): string {
		$value = $default_value;
		$unit  = $default_unit;

		if ( is_array( $raw ) ) {
			if ( isset( $raw['value'] ) && is_numeric( $raw['value'] ) ) {
				$candidate = (float) $raw['value'];
				if ( is_finite( $candidate ) ) {
					$value = max( $min, min( $max, $candidate ) );
				}
			}
			if ( isset( $raw['unit'] ) && is_string( $raw['unit'] ) && in_array( $raw['unit'], $allowed_units, true ) ) {
				$unit = $raw['unit'];
			}
		}

		return rtrim( rtrim( sprintf( '%.4F', $value ), '0' ), '.' ) . $unit;
	}
}
