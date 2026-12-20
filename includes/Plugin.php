<?php
/**
 * Main plugin composition root.
 *
 * @package WPPB
 */

declare(strict_types=1);

namespace WPPB;

use WPPB\Admin\AdminIntegration;
use WPPB\Admin\EditorPage;
use WPPB\Widgets\IconRegistry;
use WPPB\Widgets\WidgetRegistry;

/**
 * Coordinates module bootstrapping and WordPress hook registration.
 *
 * @since 0.1.0
 */
final class Plugin {

	/**
	 * Singleton plugin instance.
	 *
	 * @since 0.1.0
	 * @var self|null
	 */
	private static ?self $instance = null;

	/**
	 * Whether initialization has already run.
	 *
	 * @since 0.1.0
	 * @var bool
	 */
	private bool $initialized = false;

	/**
	 * Shared curated SVG icon registry.
	 *
	 * @since 0.1.0
	 * @var IconRegistry|null
	 */
	private ?IconRegistry $icon_registry = null;

	/**
	 * Shared widget registry.
	 *
	 * @since 0.1.0
	 * @var WidgetRegistry|null
	 */
	private ?WidgetRegistry $widget_registry = null;

	/**
	 * Prevent direct instantiation.
	 *
	 * @since 0.1.0
	 */
	private function __construct() {
	}

	/**
	 * Retrieve the shared plugin instance.
	 *
	 * @since 0.1.0
	 *
	 * @return self
	 */
	public static function instance(): self {
		if ( null === self::$instance ) {
			self::$instance = new self();
		}

		return self::$instance;
	}

	/**
	 * Register core WordPress hooks once.
	 *
	 * @since 0.1.0
	 *
	 * @return void
	 */
	public function init(): void {
		if ( $this->initialized ) {
			return;
		}

		$this->initialized = true;

		add_action( 'init', array( $this, 'load_textdomain' ) );
		add_action( 'init', array( $this, 'register_widgets' ), 10 );

		if ( function_exists( 'is_admin' ) && is_admin() ) {
			( new AdminIntegration( $this ) )->register();
			( new EditorPage( $this ) )->register();
		}

		/**
		 * Fires once WP Page Builder core has finished initializing.
		 *
		 * @since 0.1.0
		 *
		 * @param Plugin $plugin Plugin instance.
		 */
		do_action( 'wppb_loaded', $this );
	}

	/**
	 * Load plugin translations from the languages directory.
	 *
	 * @since 0.1.0
	 *
	 * @return void
	 */
	public function load_textdomain(): void {
		if ( ! defined( 'WPPB_PLUGIN_FILE' ) ) {
			return;
		}

		load_plugin_textdomain(
			'wp-page-builder',
			false,
			dirname( plugin_basename( WPPB_PLUGIN_FILE ) ) . '/languages'
		);
	}

	/**
	 * Register core widgets and fire `wppb_register_widgets`.
	 *
	 * @since 0.1.0
	 *
	 * @return void
	 */
	public function register_widgets(): void {
		$this->get_widget_registry()->register_core_widgets();
	}

	/**
	 * Return the shared curated SVG icon registry.
	 *
	 * @since 0.1.0
	 *
	 * @return IconRegistry
	 */
	public function get_icon_registry(): IconRegistry {
		if ( null === $this->icon_registry ) {
			$this->icon_registry = new IconRegistry();
		}

		return $this->icon_registry;
	}

	/**
	 * Return the shared widget registry instance.
	 *
	 * @since 0.1.0
	 *
	 * @return WidgetRegistry
	 */
	public function get_widget_registry(): WidgetRegistry {
		if ( null === $this->widget_registry ) {
			$this->widget_registry = new WidgetRegistry();
		}

		return $this->widget_registry;
	}

	/**
	 * Return post types enabled for WP Page Builder editing.
	 *
	 * Defaults to WordPress pages (`page`) per PD-03, filterable via `wppb_supported_post_types`.
	 *
	 * @since 0.1.0
	 *
	 * @return array<int, string>
	 */
	public function get_supported_post_types(): array {
		$default_types = array( 'page' );

		if ( ! function_exists( 'apply_filters' ) ) {
			return $default_types;
		}

		/**
		 * Filters the list of post types enabled for WP Page Builder.
		 *
		 * @since 0.1.0
		 *
		 * @param array<int, string> $post_types Supported post type slugs.
		 */
		$filtered = apply_filters( 'wppb_supported_post_types', $default_types );

		if ( ! is_array( $filtered ) ) {
			return $default_types;
		}

		$sanitized = array();
		foreach ( $filtered as $post_type ) {
			if ( is_string( $post_type ) && '' !== $post_type ) {
				$sanitized[] = $post_type;
			}
		}

		return array_values( array_unique( $sanitized ) );
	}
}
