<?php
/**
 * Uninstall routine for WP Page Builder.
 *
 * Follows ADR-008 (Conservative Uninstall Policy): removes plugin-level options and
 * transients while preserving user page builder post meta (`_wppb_*`) by default,
 * unless the site administrator explicitly enabled data removal.
 *
 * @package WPPB
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

$wppb_delete_data = (bool) get_option( 'wppb_delete_data_on_uninstall', false );

delete_option( 'wppb_version' );
delete_option( 'wppb_delete_data_on_uninstall' );

if ( $wppb_delete_data ) {
	$wppb_meta_keys = array(
		'_wppb_document',
		'_wppb_enabled',
		'_wppb_schema_version',
		'_wppb_compiled_css',
	);

	foreach ( $wppb_meta_keys as $wppb_meta_key ) {
		delete_post_meta_by_key( $wppb_meta_key );
	}
}
