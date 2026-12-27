<?php
/**
 * Runtime smoke checks executed inside a disposable WordPress core environment.
 *
 * @package AMMBConnect
 */

if ( ! defined( 'ABSPATH' ) || ! class_exists( '\\AMMB\\Connect\\Plugin' ) ) {
	fwrite( STDERR, "AMMB Connect was not loaded by WordPress.\n" );
	exit( 1 );
}

if ( ! shortcode_exists( 'ammb_connect' ) ) {
	fwrite( STDERR, "AMMB Connect shortcode was not registered.\n" );
	exit( 1 );
}

if ( ! WP_Block_Type_Registry::get_instance()->is_registered( 'ammb-connect/portal' ) ) {
	fwrite( STDERR, "AMMB Connect Gutenberg block was not registered.\n" );
	exit( 1 );
}

$unsafe_output = \\AMMB\\Connect\\Plugin::render_shortcode(
	array(
		'title'   => '<script>alert(1)</script>',
		'message' => '<img src=x onerror=alert(1)>',
		'label'   => '<svg onload=alert(1)>',
	)
);

if (
	false !== strpos( $unsafe_output, '<script>' ) ||
	false !== strpos( $unsafe_output, '<img' ) ||
	false !== strpos( $unsafe_output, '<svg' ) ||
	false === strpos( $unsafe_output, '&lt;script&gt;' ) ||
	false === strpos( $unsafe_output, '&lt;img' )
) {
	fwrite( STDERR, "AMMB Connect did not escape hostile shortcode/block values.\n" );
	exit( 1 );
}

add_filter(
	'ammb_connect_allowed_portal_hosts',
	function ( $hosts ) {
		$hosts[] = 'portal.ammb.example';
		return $hosts;
	}
);

// Exercise the settings sanitizer itself, not only render-time revalidation.
$accepted_settings = \\AMMB\\Connect\\Plugin::sanitize_settings(
	array( 'portal_url' => 'https://portal.ammb.example:443/members' )
);
if ( empty( $accepted_settings['portal_url'] ) ) {
	fwrite( STDERR, "AMMB Connect rejected the exact allowlisted HTTPS host on its default TLS port.\n" );
	exit( 1 );
}

$rejected_urls = array(
	'http://portal.ammb.example/members',
	'https://portal.ammb.example:444/members',
	'https://portal.ammb.example.attacker.example/members',
	'https://portal.ammb.example@attacker.example/members',
	'https://attacker.example@portal.ammb.example/members',
	'//portal.ammb.example/members',
);
foreach ( $rejected_urls as $rejected_url ) {
	$rejected_settings = \\AMMB\\Connect\\Plugin::sanitize_settings(
		array( 'portal_url' => $rejected_url )
	);
	if ( ! isset( $rejected_settings['portal_url'] ) || '' !== $rejected_settings['portal_url'] ) {
		fwrite( STDERR, "AMMB Connect accepted a non-allowlisted or unsafe portal URL: " . $rejected_url . "\n" );
		exit( 1 );
	}
}

update_option(
	\\AMMB\\Connect\\Plugin::OPTION_NAME,
	array( 'portal_url' => 'https://portal.ammb.example/members' )
);
$allowed_output = \\AMMB\\Connect\\Plugin::render_shortcode();

if ( false === strpos( $allowed_output, 'href="https://portal.ammb.example/members"' ) ) {
	fwrite( STDERR, "AMMB Connect did not render the exact allowlisted HTTPS portal URL.\n" );
	exit( 1 );
}

update_option(
	\\AMMB\\Connect\\Plugin::OPTION_NAME,
	array( 'portal_url' => 'https://attacker.example/phish' )
);
$blocked_output = \\AMMB\\Connect\\Plugin::render_shortcode();

if ( false !== strpos( $blocked_output, 'href=' ) ) {
	fwrite( STDERR, "AMMB Connect rendered a portal URL outside the exact host allowlist.\n" );
	exit( 1 );
}

update_option( 'ammb_connect_unrelated_test_sentinel', 'preserve-me' );

echo "AMMB Connect WordPress core runtime checks passed.\n";
