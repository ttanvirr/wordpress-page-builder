<?php
/**
 * Standalone authenticated visual editor admin endpoint (`admin.php?action=wppb_edit&post={id}`).
 *
 * @package WPPB
 */

declare(strict_types=1);

namespace WPPB\Admin;

use WPPB\Plugin;

/**
 * Handles authorization, asset loading, media template hooks, and standalone HTML output for the editor.
 *
 * @since 0.1.0
 */
final class EditorPage {

	/**
	 * WordPress admin action query slug (`admin.php?action=wppb_edit`).
	 *
	 * @since 0.1.0
	 * @var string
	 */
	public const ACTION_NAME = 'wppb_edit';

	/**
	 * Registered editor script handle.
	 *
	 * @since 0.1.0
	 * @var string
	 */
	public const SCRIPT_HANDLE = 'wppb-editor';

	/**
	 * Core plugin instance.
	 *
	 * @since 0.1.0
	 * @var Plugin
	 */
	private Plugin $plugin;

	/**
	 * Constructor.
	 *
	 * @since 0.1.0
	 *
	 * @param Plugin $plugin Core plugin instance.
	 */
	public function __construct( Plugin $plugin ) {
		$this->plugin = $plugin;
	}

	/**
	 * Register the authenticated `admin_action_wppb_edit` handler.
	 *
	 * @since 0.1.0
	 *
	 * @return void
	 */
	public function register(): void {
		add_action( 'admin_action_' . self::ACTION_NAME, array( $this, 'handle_request' ) );
	}

	/**
	 * Validate access and post eligibility for launching the visual editor.
	 *
	 * Kept pure so all authorization and validation branches are unit-testable without WordPress core.
	 *
	 * @since 0.1.0
	 *
	 * @param int                $post_id              Requested post ID.
	 * @param string|null        $post_type            Resolved post type, or null if post does not exist.
	 * @param string|null        $post_status          Resolved post status, or null if post does not exist.
	 * @param array<int, string> $supported_post_types Allowed post types.
	 * @param bool               $can_edit             Whether current user has `edit_post` capability.
	 * @return array{code: string, message: string, status: int}|null Null when valid, or error payload.
	 */
	public static function validate_access(
		int $post_id,
		?string $post_type,
		?string $post_status,
		array $supported_post_types,
		bool $can_edit
	): ?array {
		if ( $post_id <= 0 ) {
			return array(
				'code'    => 'wppb_invalid_post_id',
				'message' => 'A valid post ID is required to open WP Page Builder.',
				'status'  => 400,
			);
		}

		if ( null === $post_type ) {
			return array(
				'code'    => 'wppb_post_not_found',
				'message' => 'The requested post could not be found.',
				'status'  => 404,
			);
		}

		if ( 'trash' === $post_status ) {
			return array(
				'code'    => 'wppb_post_trashed',
				'message' => 'Trashed posts cannot be edited in WP Page Builder. Restore the post first.',
				'status'  => 400,
			);
		}

		if ( ! in_array( $post_type, $supported_post_types, true ) ) {
			return array(
				'code'    => 'wppb_unsupported_post_type',
				'message' => 'WP Page Builder is not enabled for this post type.',
				'status'  => 400,
			);
		}

		if ( ! $can_edit ) {
			return array(
				'code'    => 'wppb_forbidden',
				'message' => 'You do not have permission to edit this post.',
				'status'  => 403,
			);
		}

		return null;
	}

	/**
	 * Load and validate `@wordpress/scripts` `.asset.php` metadata.
	 *
	 * @since 0.1.0
	 *
	 * @param string $asset_file Absolute path to `build/editor.asset.php`.
	 * @return array{dependencies: array<int, string>, version: string}|null
	 */
	public static function load_asset_metadata( string $asset_file ): ?array {
		if ( ! file_exists( $asset_file ) || ! is_readable( $asset_file ) ) {
			return null;
		}

		$data = include $asset_file;

		if ( ! is_array( $data ) ) {
			return null;
		}

		$raw_deps = $data['dependencies'] ?? null;
		$version  = $data['version'] ?? null;

		if ( ! is_array( $raw_deps ) || ! is_string( $version ) ) {
			return null;
		}

		$dependencies = array();
		foreach ( $raw_deps as $dep ) {
			if ( is_string( $dep ) && '' !== $dep ) {
				$dependencies[] = $dep;
			}
		}

		return array(
			'dependencies' => $dependencies,
			'version'      => $version,
		);
	}

	/**
	 * Build the typed configuration payload exposed to the editor via `window.wppbEditorConfig`.
	 *
	 * @since 0.1.0
	 *
	 * @param int    $post_id        Post ID.
	 * @param string $post_title     Post title.
	 * @param string $post_status    Post status (`draft`, `publish`, `auto-draft`, etc.).
	 * @param bool   $can_publish    Whether current user can publish this post type.
	 * @param string $back_url       URL to return to the standard WordPress editor or list table.
	 * @param string $preview_url    URL to preview/view the post.
	 * @param string $rest_url                Base REST API URL for `wppb/v1/`.
	 * @param string $rest_nonce              WordPress `wp_rest` nonce.
	 * @param string $plugin_version          Plugin version string.
	 * @param string                           $frontend_base_css_url   Optional URL to `assets/css/frontend-base.css` loaded inside iframe.
	 * @param string                           $canvas_defaults_css_url Optional URL to `assets/css/canvas-defaults.css` loaded inside iframe.
	 * @param array<int, array<string, mixed>> $widgets                 Optional serialized widget schemas.
	 * @param array<string, array<string, string>> $icons               Optional curated icon definitions.
	 * @return array<string, mixed>
	 */
	public static function build_editor_config(
		int $post_id,
		string $post_title,
		string $post_status,
		bool $can_publish,
		string $back_url,
		string $preview_url,
		string $rest_url,
		string $rest_nonce,
		string $plugin_version,
		string $frontend_base_css_url = '',
		string $canvas_defaults_css_url = '',
		array $widgets = array(),
		array $icons = array()
	): array {
		return array(
			'postId'               => $post_id,
			'postTitle'            => $post_title,
			'postStatus'           => $post_status,
			'canPublish'           => $can_publish,
			'backUrl'              => $back_url,
			'previewUrl'           => $preview_url,
			'restUrl'              => $rest_url,
			'restNonce'            => $rest_nonce,
			'pluginVersion'        => $plugin_version,
			'frontendBaseCssUrl'   => $frontend_base_css_url,
			'canvasDefaultsCssUrl' => $canvas_defaults_css_url,
			'widgets'              => $widgets,
			'icons'                => $icons,
		);
	}

	/**
	 * Handle `wp-admin/admin.php?action=wppb_edit&post={id}`.
	 *
	 * Enforces authorization, prepares WordPress media and editor assets, and outputs
	 * a clean standalone HTML5 shell without WordPress Admin chrome.
	 *
	 * @since 0.1.0
	 *
	 * @return void
	 */
	public function handle_request(): void {
		// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Read-only admin navigation; object-level authorization is enforced via edit_post capability below.
		$post_id = isset( $_GET['post'] ) ? absint( wp_unslash( $_GET['post'] ) ) : 0;
		$post    = $post_id > 0 ? get_post( $post_id ) : null;

		$access_error = self::validate_access(
			$post_id,
			$post instanceof \WP_Post ? $post->post_type : null,
			$post instanceof \WP_Post ? $post->post_status : null,
			$this->plugin->get_supported_post_types(),
			$post_id > 0 && current_user_can( 'edit_post', $post_id )
		);

		if ( null !== $access_error ) {
			wp_die(
				esc_html( $this->translate_error_message( $access_error['code'], $access_error['message'] ) ),
				esc_html__( 'WP Page Builder', 'wp-page-builder' ),
				array(
					'response'  => $access_error['status'],
					'back_link' => true,
				)
			);
		}

		// Security and no-cache headers for authenticated editor document.
		nocache_headers();
		send_frame_options_header();

		$asset_file = WPPB_PLUGIN_DIR . 'build/editor.asset.php';
		$asset_meta = self::load_asset_metadata( $asset_file );

		if ( null === $asset_meta ) {
			wp_die(
				esc_html__( 'WP Page Builder editor assets have not been built yet. Run "npm run build" inside the plugin directory and reload this page.', 'wp-page-builder' ),
				esc_html__( 'WP Page Builder — Missing Build Assets', 'wp-page-builder' ),
				array(
					'response'  => 500,
					'back_link' => true,
				)
			);
		}

		/** @var \WP_Post $post */
		$this->enqueue_editor_assets( $post, $asset_meta );
		$this->render_html_shell( $post );
		exit;
	}

	/**
	 * Enqueue WordPress Media Library assets and the compiled React editor bundle.
	 *
	 * @since 0.1.0
	 *
	 * @param \WP_Post                                                 $post       Target post object.
	 * @param array{dependencies: array<int, string>, version: string} $asset_meta Compiled asset metadata.
	 * @return void
	 */
	private function enqueue_editor_assets( \WP_Post $post, array $asset_meta ): void {
		$post_id = (int) $post->ID;

		// Prepare WordPress Media Library modal assets (used in Phase 04+ image/video controls).
		wp_enqueue_media( array( 'post' => $post_id ) );

		wp_enqueue_script(
			self::SCRIPT_HANDLE,
			WPPB_PLUGIN_URL . 'build/editor.js',
			$asset_meta['dependencies'],
			$asset_meta['version'],
			true
		);

		$editor_style_path = WPPB_PLUGIN_DIR . 'build/editor.css';
		if ( file_exists( $editor_style_path ) && is_readable( $editor_style_path ) ) {
			wp_enqueue_style(
				self::SCRIPT_HANDLE,
				WPPB_PLUGIN_URL . 'build/editor.css',
				array(),
				$asset_meta['version']
			);
		}

		if ( function_exists( 'wp_set_script_translations' ) ) {
			wp_set_script_translations( self::SCRIPT_HANDLE, 'wp-page-builder' );
		}

		$post_type_object = get_post_type_object( $post->post_type );
		$publish_cap      = ( $post_type_object && isset( $post_type_object->cap->publish_posts ) )
			? $post_type_object->cap->publish_posts
			: 'publish_pages';

		$back_url = get_edit_post_link( $post_id, 'raw' );
		if ( ! is_string( $back_url ) || '' === $back_url ) {
			$back_url = admin_url( 'edit.php?post_type=' . rawurlencode( $post->post_type ) );
		}

		$preview_url = 'publish' === $post->post_status
			? (string) get_permalink( $post_id )
			: (string) get_preview_post_link( $post_id );

		$frontend_base_css_url   = WPPB_PLUGIN_URL . 'assets/css/frontend-base.css?ver=' . rawurlencode( WPPB_VERSION );
		$canvas_defaults_css_url = WPPB_PLUGIN_URL . 'assets/css/canvas-defaults.css?ver=' . rawurlencode( WPPB_VERSION );

		$widget_registry = $this->plugin->get_widget_registry();
		$widget_registry->register_core_widgets();

		$config = self::build_editor_config(
			$post_id,
			get_the_title( $post ),
			(string) $post->post_status,
			current_user_can( $publish_cap ),
			esc_url_raw( $back_url ),
			esc_url_raw( $preview_url ),
			esc_url_raw( rest_url( 'wppb/v1/' ) ),
			wp_create_nonce( 'wp_rest' ),
			WPPB_VERSION,
			esc_url_raw( $frontend_base_css_url ),
			esc_url_raw( $canvas_defaults_css_url ),
			$widget_registry->get_schemas(),
			$this->plugin->get_icon_registry()->get_all()
		);

		$encoded_config = wp_json_encode( $config, JSON_HEX_TAG | JSON_HEX_AMP );
		if ( is_string( $encoded_config ) ) {
			wp_add_inline_script(
				self::SCRIPT_HANDLE,
				'window.wppbEditorConfig = ' . $encoded_config . ';',
				'before'
			);
		}
	}

	/**
	 * Output the standalone HTML5 shell with required WordPress asset and media template hooks.
	 *
	 * @since 0.1.0
	 *
	 * @param \WP_Post $post Target post object.
	 * @return void
	 */
	private function render_html_shell( \WP_Post $post ): void {
		$post_id    = (int) $post->ID;
		$post_title = get_the_title( $post );
		$page_title = '' !== $post_title
			? sprintf(
				/* translators: %s: Post title. */
				__( 'Editing "%s" — WP Page Builder', 'wp-page-builder' ),
				$post_title
			)
			: __( 'WP Page Builder', 'wp-page-builder' );

		?>
<!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
	<meta charset="<?php echo esc_attr( get_bloginfo( 'charset' ) ); ?>">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<title><?php echo esc_html( $page_title ); ?></title>
	<style>
		html, body, #wppb-editor-root {
			margin: 0;
			padding: 0;
			height: 100%;
			width: 100%;
		}
	</style>
	<?php
	wp_print_styles();
	print_head_scripts();
	?>
</head>
<body class="wppb-editor-body">
	<div id="wppb-editor-root" data-post-id="<?php echo esc_attr( (string) $post_id ); ?>"></div>
	<?php
	wp_print_footer_scripts();
	/**
	 * Trigger WordPress admin footer script hooks (including `wp_print_media_templates`)
	 * so `wp.media` modal templates are rendered in this standalone endpoint.
	 */
	do_action( 'admin_print_footer_scripts' );
	?>
</body>
</html>
		<?php
	}

	/**
	 * Map a validation error code to a translated user-facing message.
	 *
	 * @since 0.1.0
	 *
	 * @param string $code     Internal error code.
	 * @param string $fallback Fallback English message.
	 * @return string
	 */
	private function translate_error_message( string $code, string $fallback ): string {
		return match ( $code ) {
			'wppb_invalid_post_id'       => __( 'A valid post ID is required to open WP Page Builder.', 'wp-page-builder' ),
			'wppb_post_not_found'        => __( 'The requested post could not be found.', 'wp-page-builder' ),
			'wppb_post_trashed'          => __( 'Trashed posts cannot be edited in WP Page Builder. Restore the post first.', 'wp-page-builder' ),
			'wppb_unsupported_post_type' => __( 'WP Page Builder is not enabled for this post type.', 'wp-page-builder' ),
			'wppb_forbidden'             => __( 'You do not have permission to edit this post.', 'wp-page-builder' ),
			default                      => $fallback,
		};
	}
}
