<?php
/**
 * Runtime smoke checks executed inside a disposable WordPress core environment.
 *
 * @package AMMBConnect
 */

if ( ! defined( 'ABSPATH' ) || ! class_exists( '\AMMB\Connect\Plugin' ) ) {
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

$unsafe_output = \AMMB\Connect\Plugin::render_shortcode(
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
$accepted_settings = \AMMB\Connect\Plugin::sanitize_settings(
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
	$rejected_settings = \AMMB\Connect\Plugin::sanitize_settings(
		array( 'portal_url' => $rejected_url )
	);
	if ( ! isset( $rejected_settings['portal_url'] ) || '' !== $rejected_settings['portal_url'] ) {
		fwrite( STDERR, "AMMB Connect accepted a non-allowlisted or unsafe portal URL: " . $rejected_url . "\n" );
		exit( 1 );
	}
}

update_option(
	\AMMB\Connect\Plugin::OPTION_NAME,
	array( 'portal_url' => 'https://portal.ammb.example/members' )
);
$allowed_output = \AMMB\Connect\Plugin::render_shortcode();

if ( false === strpos( $allowed_output, 'href="https://portal.ammb.example/members"' ) ) {
	fwrite( STDERR, "AMMB Connect did not render the exact allowlisted HTTPS portal URL.\n" );
	exit( 1 );
}

update_option(
	\AMMB\Connect\Plugin::OPTION_NAME,
	array( 'portal_url' => 'https://attacker.example/phish' )
);
$blocked_output = \AMMB\Connect\Plugin::render_shortcode();

if ( false !== strpos( $blocked_output, 'href=' ) ) {
	fwrite( STDERR, "AMMB Connect rendered a portal URL outside the exact host allowlist.\n" );
	exit( 1 );
}

update_option( 'ammb_connect_unrelated_test_sentinel', 'preserve-me' );


// The Gutenberg server renderer must use the same escaped public presentation.
$unsafe_block_output = \AMMB\Connect\Plugin::render_block(
	array(
		'title'   => '<script>alert(2)</script>',
		'message' => '<iframe src=x></iframe>',
		'label'   => '<svg onload=alert(2)>',
	)
);
if (
	false !== strpos( $unsafe_block_output, '<script>' ) ||
	false !== strpos( $unsafe_block_output, '<iframe' ) ||
	false !== strpos( $unsafe_block_output, '<svg' ) ||
	false === strpos( $unsafe_block_output, '&lt;script&gt;' ) ||
	false === strpos( $unsafe_block_output, '&lt;iframe' )
) {
	fwrite( STDERR, "AMMB Connect Gutenberg server rendering did not escape hostile values.\n" );
	exit( 1 );
}

// Invalid title, message and label values must fall back independently.
$invalid_title_cases = array(
	array( 'title' => array( 'unexpected' ), 'message' => 'safe', 'label' => 'safe' ),
	array( 'title' => "bad\x00title", 'message' => 'safe', 'label' => 'safe' ),
	array( 'title' => str_repeat( 'x', 241 ), 'message' => 'safe', 'label' => 'safe' ),
);
foreach ( $invalid_title_cases as $invalid_attributes ) {
	$normalized_output = \AMMB\Connect\Plugin::render_shortcode( $invalid_attributes );
	if ( false === strpos( $normalized_output, '<h2>Africa Muslim Marriage Bureau</h2>' ) ) {
		fwrite( STDERR, "AMMB Connect did not fall back from invalid title text.\n" );
		exit( 1 );
	}
}

$default_message = 'AMMB is developing a trusted, consent-led marriage-introduction ecosystem. Member services are not yet available through this website.';
$invalid_message_cases = array(
	array( 'title' => 'safe', 'message' => array( 'unexpected' ), 'label' => 'safe' ),
	array( 'title' => 'safe', 'message' => "bad\x01message", 'label' => 'safe' ),
	array( 'title' => 'safe', 'message' => str_repeat( 'm', 1201 ), 'label' => 'safe' ),
);
foreach ( $invalid_message_cases as $invalid_attributes ) {
	$normalized_output = \AMMB\Connect\Plugin::render_shortcode( $invalid_attributes );
	if ( false === strpos( $normalized_output, esc_html( $default_message ) ) ) {
		fwrite( STDERR, "AMMB Connect did not fall back from invalid message text.\n" );
		exit( 1 );
	}
}

update_option(
	\AMMB\Connect\Plugin::OPTION_NAME,
	array( 'portal_url' => 'https://portal.ammb.example/members' )
);
$invalid_label_cases = array(
	array( 'title' => 'safe', 'message' => 'safe', 'label' => array( 'unexpected' ) ),
	array( 'title' => 'safe', 'message' => 'safe', 'label' => "bad\x7Flabel" ),
	array( 'title' => 'safe', 'message' => 'safe', 'label' => str_repeat( 'l', 121 ) ),
);
foreach ( $invalid_label_cases as $invalid_attributes ) {
	$normalized_output = \AMMB\Connect\Plugin::render_shortcode( $invalid_attributes );
	if ( false === strpos( $normalized_output, '>Visit AMMB</a>' ) ) {
		fwrite( STDERR, "AMMB Connect did not fall back from invalid link-label text.\n" );
		exit( 1 );
	}
}

echo "AMMB Connect WordPress core runtime checks passed.\n";
