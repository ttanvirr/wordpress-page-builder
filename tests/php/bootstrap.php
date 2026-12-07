<?php
/**
 * PHPUnit bootstrap for standalone unit tests (no WordPress core required).
 *
 * @package WPPB
 */

declare(strict_types=1);

$wppb_autoload = dirname( __DIR__, 2 ) . '/vendor/autoload.php';

if ( file_exists( $wppb_autoload ) ) {
	require_once $wppb_autoload;
} else {
	spl_autoload_register(
		static function ( string $class_name ): void {
			$prefix = 'WPPB\\';
			$length = strlen( $prefix );

			if ( 0 !== strncmp( $prefix, $class_name, $length ) ) {
				return;
			}

			$relative_class = substr( $class_name, $length );
			$file_path      = dirname( __DIR__, 2 ) . '/includes/' . str_replace( '\\', '/', $relative_class ) . '.php';

			if ( file_exists( $file_path ) ) {
				require_once $file_path;
			}
		}
	);
}
