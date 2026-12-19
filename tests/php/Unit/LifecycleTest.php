<?php
/**
 * Unit tests for WPPB\Lifecycle requirement checks.
 *
 * @package WPPB
 */

declare(strict_types=1);

namespace WPPB\Tests\Unit;

use PHPUnit\Framework\TestCase;
use WPPB\Lifecycle;
use WPPB\Plugin;

/**
 * Tests version requirement boundaries and default plugin configuration.
 *
 * @since 0.1.0
 */
final class LifecycleTest extends TestCase {

	/**
	 * Ensure PHP versions below 8.1 are rejected.
	 *
	 * @return void
	 */
	public function test_rejects_php_versions_below_minimum(): void {
		$this->assertFalse( Lifecycle::meets_php_requirement( '7.4.33' ) );
		$this->assertFalse( Lifecycle::meets_php_requirement( '8.0.30' ) );
	}

	/**
	 * Ensure PHP 8.1 and newer versions are accepted.
	 *
	 * @return void
	 */
	public function test_accepts_supported_php_versions(): void {
		$this->assertTrue( Lifecycle::meets_php_requirement( '8.1' ) );
		$this->assertTrue( Lifecycle::meets_php_requirement( '8.1.0' ) );
		$this->assertTrue( Lifecycle::meets_php_requirement( '8.2.15' ) );
		$this->assertTrue( Lifecycle::meets_php_requirement( '8.3.10' ) );
	}

	/**
	 * Ensure WordPress versions below 6.6 are rejected.
	 *
	 * @return void
	 */
	public function test_rejects_wp_versions_below_minimum(): void {
		$this->assertFalse( Lifecycle::meets_wp_requirement( '6.4' ) );
		$this->assertFalse( Lifecycle::meets_wp_requirement( '6.5' ) );
		$this->assertFalse( Lifecycle::meets_wp_requirement( '6.5.5' ) );
	}

	/**
	 * Ensure WordPress 6.6 and newer versions are accepted.
	 *
	 * @return void
	 */
	public function test_accepts_supported_wp_versions(): void {
		$this->assertTrue( Lifecycle::meets_wp_requirement( '6.6' ) );
		$this->assertTrue( Lifecycle::meets_wp_requirement( '6.6.2' ) );
		$this->assertTrue( Lifecycle::meets_wp_requirement( '6.7.1' ) );
	}

	/**
	 * Ensure supported post types default to pages per PD-03.
	 *
	 * @return void
	 */
	public function test_default_supported_post_types_returns_page(): void {
		$this->assertSame( array( 'page' ), Plugin::instance()->get_supported_post_types() );
	}
}
