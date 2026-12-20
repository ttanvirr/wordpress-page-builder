<?php
/**
 * Unit tests for WPPB\Admin\AdminIntegration and WPPB\Admin\EditorPage.
 *
 * @package WPPB
 */

declare(strict_types=1);

namespace WPPB\Tests\Unit;

use PHPUnit\Framework\TestCase;
use WPPB\Admin\AdminIntegration;
use WPPB\Admin\EditorPage;

/**
 * Tests editor URL generation, access control branches, asset metadata loading, and config assembly.
 *
 * @since 0.1.0
 */
final class AdminIntegrationTest extends TestCase {

	/**
	 * Ensure editor URL appends action and post query parameters cleanly.
	 *
	 * @return void
	 */
	public function test_get_editor_url_formats_query_parameters(): void {
		$url = AdminIntegration::get_editor_url( 42, 'https://example.local/wp-admin/admin.php' );

		$this->assertSame( 'https://example.local/wp-admin/admin.php?action=wppb_edit&post=42', $url );
	}

	/**
	 * Ensure invalid post IDs are rejected with HTTP 400.
	 *
	 * @return void
	 */
	public function test_validate_access_rejects_invalid_post_id(): void {
		$error = EditorPage::validate_access( 0, 'page', 'draft', array( 'page' ), true );

		$this->assertNotNull( $error );
		$this->assertSame( 'wppb_invalid_post_id', $error['code'] );
		$this->assertSame( 400, $error['status'] );
	}

	/**
	 * Ensure missing posts are rejected with HTTP 404.
	 *
	 * @return void
	 */
	public function test_validate_access_rejects_missing_post(): void {
		$error = EditorPage::validate_access( 999, null, null, array( 'page' ), true );

		$this->assertNotNull( $error );
		$this->assertSame( 'wppb_post_not_found', $error['code'] );
		$this->assertSame( 404, $error['status'] );
	}

	/**
	 * Ensure trashed posts are rejected with HTTP 400.
	 *
	 * @return void
	 */
	public function test_validate_access_rejects_trashed_post(): void {
		$error = EditorPage::validate_access( 12, 'page', 'trash', array( 'page' ), true );

		$this->assertNotNull( $error );
		$this->assertSame( 'wppb_post_trashed', $error['code'] );
		$this->assertSame( 400, $error['status'] );
	}

	/**
	 * Ensure unsupported post types are rejected with HTTP 400.
	 *
	 * @return void
	 */
	public function test_validate_access_rejects_unsupported_post_type(): void {
		$error = EditorPage::validate_access( 12, 'post', 'draft', array( 'page' ), true );

		$this->assertNotNull( $error );
		$this->assertSame( 'wppb_unsupported_post_type', $error['code'] );
		$this->assertSame( 400, $error['status'] );
	}

	/**
	 * Ensure unauthorized users receive HTTP 403.
	 *
	 * @return void
	 */
	public function test_validate_access_rejects_unauthorized_user(): void {
		$error = EditorPage::validate_access( 12, 'page', 'publish', array( 'page' ), false );

		$this->assertNotNull( $error );
		$this->assertSame( 'wppb_forbidden', $error['code'] );
		$this->assertSame( 403, $error['status'] );
	}

	/**
	 * Ensure authorized users editing supported non-trashed posts pass validation.
	 *
	 * @return void
	 */
	public function test_validate_access_allows_authorized_user_for_supported_post(): void {
		$this->assertNull( EditorPage::validate_access( 12, 'page', 'draft', array( 'page' ), true ) );
		$this->assertNull( EditorPage::validate_access( 12, 'page', 'auto-draft', array( 'page' ), true ) );
		$this->assertNull( EditorPage::validate_access( 12, 'page', 'publish', array( 'page' ), true ) );
	}

	/**
	 * Ensure missing asset metadata files return null safely.
	 *
	 * @return void
	 */
	public function test_load_asset_metadata_returns_null_when_missing(): void {
		$this->assertNull( EditorPage::load_asset_metadata( '/non-existent/path/editor.asset.php' ) );
	}

	/**
	 * Ensure valid asset metadata files are parsed cleanly.
	 *
	 * @return void
	 */
	public function test_load_asset_metadata_parses_valid_asset_file(): void {
		$temp_file = tempnam( sys_get_temp_dir(), 'wppb_asset_' );
		$this->assertIsString( $temp_file );

		file_put_contents(
			$temp_file,
			"<?php return array( 'dependencies' => array( 'react-dom', 'react-jsx-runtime', 'wp-i18n' ), 'version' => 'abc123' );"
		);

		$meta = EditorPage::load_asset_metadata( $temp_file );
		unlink( $temp_file );

		$this->assertSame(
			array(
				'dependencies' => array( 'react-dom', 'react-jsx-runtime', 'wp-i18n' ),
				'version'      => 'abc123',
			),
			$meta
		);
	}

	/**
	 * Ensure build_editor_config produces the expected JS bootstrap shape.
	 *
	 * @return void
	 */
	public function test_build_editor_config_shape(): void {
		$config = EditorPage::build_editor_config(
			42,
			'Landing Page',
			'draft',
			true,
			'https://example.local/wp-admin/post.php?post=42&action=edit',
			'https://example.local/?page_id=42&preview=true',
			'https://example.local/wp-json/wppb/v1/',
			'nonce_value',
			'0.1.0'
		);

		$this->assertSame( 42, $config['postId'] );
		$this->assertSame( 'Landing Page', $config['postTitle'] );
		$this->assertSame( 'draft', $config['postStatus'] );
		$this->assertTrue( $config['canPublish'] );
		$this->assertSame( 'https://example.local/wp-admin/post.php?post=42&action=edit', $config['backUrl'] );
		$this->assertSame( 'https://example.local/?page_id=42&preview=true', $config['previewUrl'] );
		$this->assertSame( 'https://example.local/wp-json/wppb/v1/', $config['restUrl'] );
		$this->assertSame( 'nonce_value', $config['restNonce'] );
		$this->assertSame( '0.1.0', $config['pluginVersion'] );
		$this->assertSame( '', $config['frontendBaseCssUrl'] );
		$this->assertSame( '', $config['canvasDefaultsCssUrl'] );
		$this->assertSame( array(), $config['widgets'] );
		$this->assertSame( array(), $config['icons'] );

		$config_with_css = EditorPage::build_editor_config(
			42,
			'Landing Page',
			'draft',
			true,
			'https://example.local/wp-admin/post.php?post=42&action=edit',
			'https://example.local/?page_id=42&preview=true',
			'https://example.local/wp-json/wppb/v1/',
			'nonce_value',
			'0.1.0',
			'https://example.local/wp-content/plugins/wp-page-builder/assets/css/frontend-base.css?ver=0.1.0',
			'https://example.local/wp-content/plugins/wp-page-builder/assets/css/canvas-defaults.css?ver=0.1.0'
		);

		$this->assertSame(
			'https://example.local/wp-content/plugins/wp-page-builder/assets/css/frontend-base.css?ver=0.1.0',
			$config_with_css['frontendBaseCssUrl']
		);
		$this->assertSame(
			'https://example.local/wp-content/plugins/wp-page-builder/assets/css/canvas-defaults.css?ver=0.1.0',
			$config_with_css['canvasDefaultsCssUrl']
		);
	}
}
