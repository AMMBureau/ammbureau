<?php
/**
 * Remove only this plugin's local configuration on every site.
 *
 * No AMMB member records are stored by this initial release.
 *
 * @package AMMBConnect
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

if ( is_multisite() ) {
	$ammb_connect_offset = 0;
	$ammb_connect_batch  = 100;

	// Process bounded batches so large networks are not loaded into memory at once.
	do {
		$ammb_connect_site_ids = get_sites(
			array(
				'fields'  => 'ids',
				'number'  => $ammb_connect_batch,
				'offset'  => $ammb_connect_offset,
				'orderby' => 'ID',
				'order'   => 'ASC',
			)
		);

		foreach ( $ammb_connect_site_ids as $ammb_connect_site_id ) {
			switch_to_blog( (int) $ammb_connect_site_id );
			try {
				delete_option( 'ammb_connect_settings' );
			} finally {
				restore_current_blog();
			}
		}

		$ammb_connect_count  = count( $ammb_connect_site_ids );
		$ammb_connect_offset = $ammb_connect_offset + $ammb_connect_count;
	} while ( $ammb_connect_batch === $ammb_connect_count );
} else {
	delete_option( 'ammb_connect_settings' );
}
