<?php
/**
 * WordPress Admin entry points for launching WP Page Builder.
 *
 * @package WPPB
 */

declare(strict_types=1);

namespace WPPB\Admin;

use WPPB\Plugin;

/**
 * Registers row actions and a standard post editor launcher box for supported post types.
 *
 * @since 0.1.0
 */
final class AdminIntegration {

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
	 * Register WordPress Admin hooks.
	 *
	 * @since 0.1.0
	 *
	 * @return void
	 */
	public function register(): void {
		add_filter( 'page_row_actions', array( $this, 'add_row_action' ), 10, 2 );
		add_filter( 'post_row_actions', array( $this, 'add_row_action' ), 10, 2 );
		add_action( 'add_meta_boxes', array( $this, 'register_meta_box' ), 10, 2 );
	}

	/**
	 * Build the admin URL to launch the visual editor for a given post ID.
	 *
	 * @since 0.1.0
	 *
	 * @param int         $post_id  Post ID.
	 * @param string|null $base_url Optional base admin.php URL (primarily for unit testing).
	 * @return string
	 */
	public static function get_editor_url( int $post_id, ?string $base_url = null ): string {
		$target_base = null !== $base_url ? $base_url : admin_url( 'admin.php' );
		$query       = array(
			'action' => EditorPage::ACTION_NAME,
			'post'   => $post_id,
		);

		if ( function_exists( 'add_query_arg' ) ) {
			return add_query_arg( $query, $target_base );
		}

		$separator = false === strpos( $target_base, '?' ) ? '?' : '&';

		return $target_base . $separator . http_build_query( $query );
	}

	/**
	 * Add an "Edit with WP Page Builder" action link to eligible post list rows.
	 *
	 * @since 0.1.0
	 *
	 * @param array<string, string> $actions Existing row action HTML links.
	 * @param \WP_Post              $post    Current post object.
	 * @return array<string, string>
	 */
	public function add_row_action( array $actions, \WP_Post $post ): array {
		if ( ! $this->is_post_eligible( $post ) ) {
			return $actions;
		}

		$post_id    = (int) $post->ID;
		$editor_url = self::get_editor_url( $post_id );
		$post_title = _draft_or_post_title( $post_id );

		$aria_label = sprintf(
			/* translators: %s: Post title. */
			__( 'Edit &#8220;%s&#8221; with WP Page Builder', 'wp-page-builder' ),
			$post_title
		);

		$actions['wppb_edit'] = sprintf(
			'<a href="%1$s" aria-label="%2$s">%3$s</a>',
			esc_url( $editor_url ),
			esc_attr( $aria_label ),
			esc_html__( 'Edit with WP Page Builder', 'wp-page-builder' )
		);

		return $actions;
	}

	/**
	 * Register the WP Page Builder launcher meta box in the standard post editor.
	 *
	 * Works consistently in both the Gutenberg Block Editor and the Classic Editor.
	 *
	 * @since 0.1.0
	 *
	 * @param string           $post_type Current screen post type.
	 * @param \WP_Post|mixed   $post      Current post object.
	 * @return void
	 */
	public function register_meta_box( string $post_type, $post ): void {
		if ( ! $post instanceof \WP_Post ) {
			return;
		}

		if ( ! in_array( $post_type, $this->plugin->get_supported_post_types(), true ) ) {
			return;
		}

		if ( ! $this->is_post_eligible( $post ) ) {
			return;
		}

		add_meta_box(
			'wppb-editor-launcher',
			__( 'WP Page Builder', 'wp-page-builder' ),
			array( $this, 'render_meta_box' ),
			$post_type,
			'side',
			'high'
		);
	}

	/**
	 * Render the WP Page Builder launcher meta box contents.
	 *
	 * @since 0.1.0
	 *
	 * @param \WP_Post $post Current post object.
	 * @return void
	 */
	public function render_meta_box( \WP_Post $post ): void {
		if ( ! $this->is_post_eligible( $post ) ) {
			return;
		}

		$post_id    = (int) $post->ID;
		$is_enabled = '1' === (string) get_post_meta( $post_id, '_wppb_enabled', true );
		$editor_url = self::get_editor_url( $post_id );

		?>
		<div class="wppb-admin-launcher">
			<p>
				<?php
				if ( $is_enabled ) {
					esc_html_e( 'This page is currently managed with WP Page Builder.', 'wp-page-builder' );
				} else {
					esc_html_e( 'Design this page visually using WP Page Builder.', 'wp-page-builder' );
				}
				?>
			</p>
			<p>
				<a href="<?php echo esc_url( $editor_url ); ?>" class="button button-primary button-large" style="width: 100%; text-align: center;">
					<?php esc_html_e( 'Edit with WP Page Builder', 'wp-page-builder' ); ?>
				</a>
			</p>
		</div>
		<?php
	}

	/**
	 * Check whether a post can be launched in WP Page Builder by the current user.
	 *
	 * @since 0.1.0
	 *
	 * @param \WP_Post $post Post object to check.
	 * @return bool
	 */
	private function is_post_eligible( \WP_Post $post ): bool {
		if ( ! in_array( $post->post_type, $this->plugin->get_supported_post_types(), true ) ) {
			return false;
		}

		if ( 'trash' === $post->post_status ) {
			return false;
		}

		return current_user_can( 'edit_post', $post->ID );
	}
}
