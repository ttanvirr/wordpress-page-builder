<?php
/**
 * Plugin activation, deactivation, and environment requirement checks.
 *
 * @package WPPB
 */

declare(strict_types=1);

namespace WPPB;

/**
 * Manages plugin lifecycle hooks and platform requirement checks.
 *
 * @since 0.1.0
 */
final class Lifecycle {

	/**
	 * Minimum supported PHP version.
	 *
	 * @since 0.1.0
	 * @var string
	 */
	public const MIN_PHP_VERSION = '8.1';

	/**
	 * Minimum supported WordPress version.
	 *
	 * @since 0.1.0
	 * @var string
	 */
	public const MIN_WP_VERSION = '6.5';

	/**
	 * Check whether a PHP version meets the minimum requirement.
	 *
	 * @since 0.1.0
	 *
	 * @param string $php_version PHP version string to test.
	 * @return bool
	 */
	public static function meets_php_requirement( string $php_version ): bool {
		return version_compare( $php_version, self::MIN_PHP_VERSION, '>=' );
	}

	/**
	 * Check whether a WordPress version meets the minimum requirement.
	 *
	 * @since 0.1.0
	 *
	 * @param string $wp_version WordPress version string to test.
	 * @return bool
	 */
	public static function meets_wp_requirement( string $wp_version ): bool {
		return version_compare( $wp_version, self::MIN_WP_VERSION, '>=' );
	}

	/**
	 * Run plugin activation routine.
	 *
	 * Validates minimum platform versions gracefully and records the installed plugin version.
	 *
	 * @since 0.1.0
	 *
	 * @return void
	 */
	public static function activate(): void {
		$current_wp = isset( $GLOBALS['wp_version'] ) ? (string) $GLOBALS['wp_version'] : '0.0.0';

		if ( ! self::meets_php_requirement( PHP_VERSION ) ) {
			if ( function_exists( 'deactivate_plugins' ) && defined( 'WPPB_PLUGIN_FILE' ) ) {
				deactivate_plugins( plugin_basename( WPPB_PLUGIN_FILE ) );
			}

			wp_die(
				sprintf(
					/* translators: 1: Required PHP version, 2: Current PHP version. */
					esc_html__( 'WP Page Builder cannot be activated because it requires PHP %1$s or higher (found %2$s).', 'wp-page-builder' ),
					esc_html( self::MIN_PHP_VERSION ),
					esc_html( PHP_VERSION )
				),
				esc_html__( 'Plugin Activation Error', 'wp-page-builder' ),
				array( 'back_link' => true )
			);
		}

		if ( ! self::meets_wp_requirement( $current_wp ) ) {
			if ( function_exists( 'deactivate_plugins' ) && defined( 'WPPB_PLUGIN_FILE' ) ) {
				deactivate_plugins( plugin_basename( WPPB_PLUGIN_FILE ) );
			}

			wp_die(
				sprintf(
					/* translators: 1: Required WordPress version, 2: Current WordPress version. */
					esc_html__( 'WP Page Builder cannot be activated because it requires WordPress %1$s or higher (found %2$s).', 'wp-page-builder' ),
					esc_html( self::MIN_WP_VERSION ),
					esc_html( $current_wp )
				),
				esc_html__( 'Plugin Activation Error', 'wp-page-builder' ),
				array( 'back_link' => true )
			);
		}

		if ( defined( 'WPPB_VERSION' ) ) {
			update_option( 'wppb_version', WPPB_VERSION, false );
		}
	}

	/**
	 * Run plugin deactivation routine.
	 *
	 * Intentionally preserves all saved page builder documents (`_wppb_*` post meta).
	 *
	 * @since 0.1.0
	 *
	 * @return void
	 */
	public static function deactivate(): void {
		// Reserved for cleaning temporary plugin transients or scheduled hooks in future phases.
	}
}
