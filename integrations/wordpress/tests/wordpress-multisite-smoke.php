<?php
/**
 * Verify AMMB Connect settings remain scoped to each multisite blog.
 *
 * @package AMMBConnect
 */

if ( ! defined( 'ABSPATH' ) || ! is_multisite() || ! class_exists( '\\AMMB\\Connect\\Plugin' ) ) {
	fwrite( STDERR, "AMMB Connect multisite test requires a loaded multisite WordPress runtime.\n" );
	exit( 1 );
}

$sites = get_sites(
	array(
		'number' => 0,
		'fields' => 'ids',
	)
);
if ( count( $sites ) < 2 ) {
	fwrite( STDERR, "AMMB Connect multisite test requires at least two sites.\n" );
	exit( 1 );
}

$site_one = (int) get_current_blog_id();
$site_two = 0;
foreach ( $sites as $site_id ) {
	if ( $site_one !== (int) $site_id ) {
		$site_two = (int) $site_id;
		break;
	}
}
if ( ! $site_two ) {
	fwrite( STDERR, "AMMB Connect multisite test could not identify a second site.\n" );
	exit( 1 );
}

add_filter(
	'ammb_connect_allowed_portal_hosts',
	function ( $hosts ) {
		$hosts[] = 'portal-one.ammb.example';
		$hosts[] = 'portal-two.ammb.example';
		return $hosts;
	}
);

$option_name = \\AMMB\\Connect\\Plugin::OPTION_NAME;
$missing     = new stdClass();
$original_one = get_option( $option_name, $missing );

switch_to_blog( $site_two );
$original_two = get_option( $option_name, $missing );
restore_current_blog();

try {
	switch_to_blog( $site_one );
	update_option( $option_name, array( 'portal_url' => 'https://portal-one.ammb.example/members' ) );
	$one_output = \\AMMB\\Connect\\Plugin::render_shortcode();
	if ( false === strpos( $one_output, 'href="https://portal-one.ammb.example/members"' ) ) {
		throw new RuntimeException( 'Site one did not render its own AMMB portal setting.' );
	}
	restore_current_blog();

	switch_to_blog( $site_two );
	$two_before = \\AMMB\\Connect\\Plugin::render_shortcode();
	if ( false !== strpos( $two_before, 'href=' ) ) {
		throw new RuntimeException( 'Site two inherited site one AMMB portal settings.' );
	}
	update_option( $option_name, array( 'portal_url' => 'https://portal-two.ammb.example/members' ) );
	$two_output = \\AMMB\\Connect\\Plugin::render_shortcode();
	if ( false === strpos( $two_output, 'href="https://portal-two.ammb.example/members"' ) ||
		false !== strpos( $two_output, 'portal-one.ammb.example' ) ) {
		throw new RuntimeException( 'Site two did not render only its own AMMB portal setting.' );
	}
	restore_current_blog();

	switch_to_blog( $site_one );
	$one_again = \\AMMB\\Connect\\Plugin::render_shortcode();
	if ( false === strpos( $one_again, 'portal-one.ammb.example' ) ||
		false !== strpos( $one_again, 'portal-two.ammb.example' ) ) {
		throw new RuntimeException( 'Site one settings were contaminated by site two.' );
	}
	restore_current_blog();

	if ( false !== get_site_option( $option_name, false ) ) {
		throw new RuntimeException( 'AMMB Connect unexpectedly wrote a network-wide option.' );
	}
} finally {
	switch_to_blog( $site_one );
	if ( $original_one === $missing ) {
		delete_option( $option_name );
	} else {
		update_option( $option_name, $original_one );
	}
	restore_current_blog();

	switch_to_blog( $site_two );
	if ( $original_two === $missing ) {
		delete_option( $option_name );
	} else {
		update_option( $option_name, $original_two );
	}
	restore_current_blog();
}

echo "AMMB Connect multisite per-site settings isolation checks passed.\n";
