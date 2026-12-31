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
	$offset = 0;
	$batch  = 100;

	// Process bounded batches so large networks are not loaded into memory at once.
	do {
		$site_ids = get_sites(
			array(
				'fields'  => 'ids',
				'number'  => $batch,
				'offset'  => $offset,
				'orderby' => 'ID',
				'order'   => 'ASC',
			)
		);

		foreach ( $site_ids as $site_id ) {
			switch_to_blog( (int) $site_id );
			try {
				delete_option( 'ammb_connect_settings' );
			} finally {
				restore_current_blog();
			}
		}

		$count  = count( $site_ids );
		$offset = $offset + $count;
	} while ( $batch === $count );
} else {
	delete_option( 'ammb_connect_settings' );
}
