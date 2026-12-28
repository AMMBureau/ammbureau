<?php
/**
 * Lightweight WordPress-hook smoke test for the WooCommerce foundation.
 *
 * @package AMMBWooCommerce
 */

define( 'ABSPATH', __DIR__ . '/' );

$GLOBALS['ammb_test_hooks'] = array();

function add_action( $hook, $callback ) {
	$GLOBALS['ammb_test_hooks'][ $hook ][] = $callback;
}

function current_user_can( $capability ) {
	return in_array( $capability, array( 'activate_plugins', 'manage_woocommerce' ), true );
}

function __( $text, $domain = 'default' ) {
	return $text;
}

function esc_html__( $text, $domain = 'default' ) {
	return htmlspecialchars( $text, ENT_QUOTES, 'UTF-8' );
}

function esc_html( $text ) {
	return htmlspecialchars( $text, ENT_QUOTES, 'UTF-8' );
}

function add_submenu_page( $parent, $page_title, $menu_title, $capability, $slug, $callback ) {
	$GLOBALS['ammb_test_submenu'] = compact( 'parent', 'page_title', 'menu_title', 'capability', 'slug', 'callback' );
}

class WooCommerce {}

require __DIR__ . '/../ammb-for-woocommerce/ammb-woocommerce.php';

if ( empty( $GLOBALS['ammb_test_hooks']['plugins_loaded'] ) ) {
	fwrite( STDERR, "Plugin did not register its bootstrap hook.\n" );
	exit( 1 );
}

call_user_func( $GLOBALS['ammb_test_hooks']['plugins_loaded'][0] );

if ( ! class_exists( '\AMMB\WooCommerce\Plugin' ) ) {
	fwrite( STDERR, "WooCommerce integration bootstrap did not load.\n" );
	exit( 1 );
}

call_user_func( $GLOBALS['ammb_test_hooks']['admin_menu'][0] );

if ( empty( $GLOBALS['ammb_test_submenu'] ) || 'ammb-for-woocommerce' !== $GLOBALS['ammb_test_submenu']['slug'] ) {
	fwrite( STDERR, "AMMB WooCommerce admin page was not registered.\n" );
	exit( 1 );
}

ob_start();
call_user_func( $GLOBALS['ammb_test_submenu']['callback'] );
$output = ob_get_clean();

foreach ( array( 'API connection: not configured', 'Webhook receiver: disabled', 'Order and customer synchronization: disabled' ) as $expected ) {
	if ( false === strpos( $output, $expected ) ) {
		fwrite( STDERR, "Missing honest readiness statement: " . $expected . "\n" );
		exit( 1 );
	}
}

if ( false !== strpos( $output, 'wp_remote_' ) || false !== strpos( $output, 'Authorization:' ) ) {
	fwrite( STDERR, "Unexpected network or credential marker in admin output.\n" );
	exit( 1 );
}

echo "AMMB WooCommerce local-only bootstrap smoke test passed.\n";
