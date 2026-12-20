<?php
/**
 * Plugin Name:       TAS Page Builder
 * Description:       An original visual page builder for WordPress with scoped, server-rendered frontend output.
 * Version:           0.1.0
 * Requires at least: 6.6
 * Requires PHP:      8.1
 * Author:            Artisan Tanvir
 * Update URI:        false
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       wp-page-builder
 * Domain Path:       /languages
 *
 * @package WPPB
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'WPPB_VERSION', '0.1.0' );
define( 'WPPB_MIN_PHP_VERSION', '8.1' );
define( 'WPPB_MIN_WP_VERSION', '6.6' );
define( 'WPPB_PLUGIN_FILE', __FILE__ );
define( 'WPPB_PLUGIN_DIR', plugin_dir_path( __FILE__ ) );
define( 'WPPB_PLUGIN_URL', plugin_dir_url( __FILE__ ) );

/**
 * Display an admin notice when the minimum PHP version is not met.
 *
 * Kept PHP 7.x-parseable so unsupported hosts receive a clean notice instead of a fatal parse error.
 *
 * @since 0.1.0
 *
 * @return void
 */
function wppb_render_php_version_notice() {
	$message = sprintf(
		/* translators: 1: Required PHP version, 2: Current PHP version. */
		esc_html__( 'WP Page Builder requires PHP %1$s or higher. Your site is running PHP %2$s.', 'wp-page-builder' ),
		esc_html( WPPB_MIN_PHP_VERSION ),
		esc_html( PHP_VERSION )
	);

	printf( '<div class="notice notice-error"><p>%s</p></div>', esc_html( $message ) );
}

/**
 * Display an admin notice when the minimum WordPress version is not met.
 *
 * @since 0.1.0
 *
 * @return void
 */
function wppb_render_wp_version_notice() {
	global $wp_version;

	$message = sprintf(
		/* translators: 1: Required WordPress version, 2: Current WordPress version. */
		esc_html__( 'WP Page Builder requires WordPress %1$s or higher. Your site is running WordPress %2$s.', 'wp-page-builder' ),
		esc_html( WPPB_MIN_WP_VERSION ),
		esc_html( isset( $wp_version ) ? (string) $wp_version : '' )
	);

	printf( '<div class="notice notice-error"><p>%s</p></div>', esc_html( $message ) );
}

if ( version_compare( PHP_VERSION, WPPB_MIN_PHP_VERSION, '<' ) ) {
	add_action( 'admin_notices', 'wppb_render_php_version_notice' );
	return;
}

if ( isset( $GLOBALS['wp_version'] ) && version_compare( (string) $GLOBALS['wp_version'], WPPB_MIN_WP_VERSION, '<' ) ) {
	add_action( 'admin_notices', 'wppb_render_wp_version_notice' );
	return;
}

/**
 * Load Composer autoloader when installed, with a lightweight built-in PSR-4 fallback
 * for the WPPB\ namespace so fresh LocalWP symlinks activate cleanly even before Composer runs.
 */
$wppb_composer_autoload = WPPB_PLUGIN_DIR . 'vendor/autoload.php';
if ( file_exists( $wppb_composer_autoload ) ) {
	require_once $wppb_composer_autoload;
} else {
	spl_autoload_register(
		static function ( $class_name ) {
			$prefix = 'WPPB\\';
			$length = strlen( $prefix );

			if ( 0 !== strncmp( $prefix, $class_name, $length ) ) {
				return;
			}

			$relative_class = substr( $class_name, $length );
			$file_path      = WPPB_PLUGIN_DIR . 'includes/' . str_replace( '\\', '/', $relative_class ) . '.php';

			if ( file_exists( $file_path ) ) {
				require_once $file_path;
			}
		}
	);
}

register_activation_hook( WPPB_PLUGIN_FILE, array( \WPPB\Lifecycle::class, 'activate' ) );
register_deactivation_hook( WPPB_PLUGIN_FILE, array( \WPPB\Lifecycle::class, 'deactivate' ) );

/**
 * Bootstrap the plugin after all WordPress plugins are loaded.
 *
 * @since 0.1.0
 *
 * @return void
 */
function wppb_bootstrap() {
	\WPPB\Plugin::instance()->init();
}
add_action( 'plugins_loaded', 'wppb_bootstrap' );
