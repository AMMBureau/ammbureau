<?php
/**
 * Minimal bootstrap smoke test using WordPress function stubs.
 *
 * @package AMMBConnect
 */

define( 'ABSPATH', __DIR__ . '/' );

$GLOBALS['ammb_test_hooks']     = array();
$GLOBALS['ammb_test_shortcodes'] = array();
$GLOBALS['ammb_test_blocks'] = array();

function add_action( $hook, $callback ) {
	$GLOBALS['ammb_test_hooks'][] = $hook;
}

function add_shortcode( $tag, $callback ) {
	$GLOBALS['ammb_test_shortcodes'][ $tag ] = $callback;
}

function register_block_type( $name, $args = array() ) {
	$GLOBALS['ammb_test_blocks'][ $name ] = $args;
}

require_once dirname( __DIR__ ) . '/includes/class-plugin.php';

\AMMB\Connect\Plugin::init();
\AMMB\Connect\Plugin::register_shortcodes();
\AMMB\Connect\Plugin::register_blocks();

if ( ! in_array( 'init', $GLOBALS['ammb_test_hooks'], true ) ) {
	fwrite( STDERR, "Missing init hook.\n" );
	exit( 1 );
}

if ( ! in_array( 'admin_menu', $GLOBALS['ammb_test_hooks'], true ) ) {
	fwrite( STDERR, "Missing admin_menu hook.\n" );
	exit( 1 );
}

if ( ! in_array( 'admin_init', $GLOBALS['ammb_test_hooks'], true ) ) {
	fwrite( STDERR, "Missing admin_init hook.\n" );
	exit( 1 );
}

if ( ! isset( $GLOBALS['ammb_test_shortcodes']['ammb_connect'] ) ) {
	fwrite( STDERR, "Missing ammb_connect shortcode.\n" );
	exit( 1 );
}

$block_path = dirname( __DIR__ ) . '/includes/../blocks/portal';
if ( ! isset( $GLOBALS['ammb_test_blocks'][ $block_path ]['render_callback'] ) || ! is_callable( $GLOBALS['ammb_test_blocks'][ $block_path ]['render_callback'] ) ) {
	fwrite( STDERR, "Missing AMMB portal Gutenberg block registration or render callback.\\n" );
	exit( 1 );
}

$metadata_path = dirname( __DIR__ ) . '/blocks/portal/block.json';
$metadata      = json_decode( file_get_contents( $metadata_path ), true );
if ( ! is_array( $metadata ) || 'ammb-connect/portal' !== $metadata['name'] || 'file:./index.js' !== $metadata['editorScript'] ) {
	fwrite( STDERR, "Invalid AMMB portal Gutenberg block metadata.\\n" );
	exit( 1 );
}

echo "AMMB Connect bootstrap and Gutenberg block smoke tests passed.\\n";
