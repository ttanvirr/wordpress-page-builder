<?php
/**
 * Central extensible widget registry for WP Page Builder.
 *
 * @package WPPB
 */

declare(strict_types=1);

namespace WPPB\Widgets;

use WPPB\Widgets\Core\ButtonWidget;
use WPPB\Widgets\Core\ContainerWidget;
use WPPB\Widgets\Core\DividerWidget;
use WPPB\Widgets\Core\HeadingWidget;
use WPPB\Widgets\Core\IconBoxWidget;
use WPPB\Widgets\Core\IconWidget;
use WPPB\Widgets\Core\ImageWidget;
use WPPB\Widgets\Core\SpacerWidget;
use WPPB\Widgets\Core\TextWidget;
use WPPB\Widgets\Core\VideoWidget;

/**
 * Stores registered widgets, exposes serialized schemas to the editor, and fires
 * the `wppb_register_widgets` extension hook for third-party widgets.
 *
 * @since 0.1.0
 */
final class WidgetRegistry {

	/**
	 * Allowed widget type slug pattern.
	 *
	 * @since 0.1.0
	 * @var string
	 */
	private const TYPE_SLUG_REGEX = '/^[a-z][a-z0-9-]{0,39}$/';

	/**
	 * Registered widgets keyed by type slug.
	 *
	 * @since 0.1.0
	 * @var array<string, WidgetInterface>
	 */
	private array $widgets = array();

	/**
	 * Whether core widgets and the `wppb_register_widgets` hook have run.
	 *
	 * @since 0.1.0
	 * @var bool
	 */
	private bool $booted = false;

	/**
	 * Register a widget implementation when its type slug is valid.
	 *
	 * @since 0.1.0
	 *
	 * @param WidgetInterface $widget Widget instance.
	 * @return bool True when registered, false if slug is invalid.
	 */
	public function register( WidgetInterface $widget ): bool {
		$type = $widget->get_type();
		if ( ! preg_match( self::TYPE_SLUG_REGEX, $type ) ) {
			return false;
		}

		$this->widgets[ $type ] = $widget;
		return true;
	}

	/**
	 * Register core MVP widgets (`container` + 9 initial widgets) once and fire
	 * `wppb_register_widgets` for extensions.
	 *
	 * @since 0.1.0
	 *
	 * @return void
	 */
	public function register_core_widgets(): void {
		if ( $this->booted ) {
			return;
		}

		$this->booted = true;

		$core_widgets = array(
			new ContainerWidget(),
			new HeadingWidget(),
			new TextWidget(),
			new ButtonWidget(),
			new DividerWidget(),
			new SpacerWidget(),
			new IconWidget(),
			new IconBoxWidget(),
			new ImageWidget(),
			new VideoWidget(),
		);

		foreach ( $core_widgets as $widget ) {
			$this->register( $widget );
		}

		if ( function_exists( 'do_action' ) ) {
			/**
			 * Fires after core WP Page Builder widgets are registered.
			 *
			 * Extensions register custom `WidgetInterface` implementations via `$registry->register()`.
			 *
			 * @since 0.1.0
			 *
			 * @param WidgetRegistry $registry Active widget registry.
			 */
			do_action( 'wppb_register_widgets', $this );
		}
	}

	/**
	 * Check whether a widget type slug is registered.
	 *
	 * @since 0.1.0
	 *
	 * @param string $type Widget type slug.
	 * @return bool
	 */
	public function has( string $type ): bool {
		return isset( $this->widgets[ $type ] );
	}

	/**
	 * Retrieve a registered widget by type slug.
	 *
	 * @since 0.1.0
	 *
	 * @param string $type Widget type slug.
	 * @return WidgetInterface|null
	 */
	public function get( string $type ): ?WidgetInterface {
		return $this->widgets[ $type ] ?? null;
	}

	/**
	 * Return all registered widget instances keyed by type slug.
	 *
	 * @since 0.1.0
	 *
	 * @return array<string, WidgetInterface>
	 */
	public function all(): array {
		return $this->widgets;
	}

	/**
	 * Return JSON-serializable declarative schemas for editor hydration and REST APIs.
	 *
	 * @since 0.1.0
	 *
	 * @return array<int, array<string, mixed>>
	 */
	public function get_schemas(): array {
		$schemas = array();

		foreach ( $this->widgets as $widget ) {
			$schemas[] = array(
				'type'               => $widget->get_type(),
				'label'              => $widget->get_label(),
				'category'           => $widget->get_category(),
				'icon'               => $widget->get_icon(),
				'supportsChildren'   => $widget->supports_children(),
				'innerStyleSelector' => $widget->get_inner_style_selector(),
				'styleSupports'      => $widget->get_style_supports(),
				'contentSchema'      => $widget->get_content_schema(),
				'defaultContent'     => $widget->get_default_content(),
			);
		}

		return $schemas;
	}

	/**
	 * Return the `styleTargetMap` (`type => innerSelector`) used by CSS compilers.
	 *
	 * @since 0.1.0
	 *
	 * @return array<string, string>
	 */
	public function get_style_target_map(): array {
		$map = array();
		foreach ( $this->widgets as $type => $widget ) {
			$map[ $type ] = $widget->get_inner_style_selector();
		}

		return $map;
	}
}
