<?php
/**
 * Remove only this plugin's local configuration.
 *
 * No AMMB member records are stored by this initial release.
 *
 * @package AMMBConnect
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

delete_option( 'ammb_connect_settings' );
