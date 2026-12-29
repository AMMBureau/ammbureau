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
	return ! empty( $GLOBALS['ammb_test_capabilities'][ $capability ] );
}

$GLOBALS['ammb_test_capabilities'] = array(
	'activate_plugins'    => true,
	'manage_woocommerce' => true,
);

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

if ( empty( $GLOBALS['ammb_test_submenu'] ) || 'ammb-for-woocommerce' !== $GLOBALS['ammb_test_submenu']['slug'] || 'manage_woocommerce' !== $GLOBALS['ammb_test_submenu']['capability'] ) {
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

// The foundation must not register order/customer, REST, payment or outbound-delivery hooks.
$registered_hooks = array_keys( $GLOBALS['ammb_test_hooks'] );
foreach ( array( 'woocommerce_checkout_order_processed', 'woocommerce_new_order', 'woocommerce_order_status_changed', 'rest_api_init', 'woocommerce_payment_complete', 'http_api_curl' ) as $forbidden_hook ) {
	if ( in_array( $forbidden_hook, $registered_hooks, true ) ) {
		fwrite( STDERR, "Unexpected operational integration hook registered: " . $forbidden_hook . "\\n" );
		exit( 1 );
	}
}

// A user without the WooCommerce management capability must receive no admin output.
$GLOBALS['ammb_test_capabilities']['manage_woocommerce'] = false;
ob_start();
call_user_func( $GLOBALS['ammb_test_submenu']['callback'] );
$denied_output = ob_get_clean();
if ( '' !== $denied_output ) {
	fwrite( STDERR, "Lower-privilege user received AMMB WooCommerce admin output.\\n" );
	exit( 1 );
}

if ( array_keys( $GLOBALS['ammb_test_hooks'] ) !== array( 'plugins_loaded', 'admin_menu' ) ) {
	fwrite( STDERR, "Unexpected hooks registered by the local-only plugin foundation.\\n" );
	exit( 1 );
}

echo "AMMB WooCommerce local-only bootstrap and capability smoke tests passed.\\n";
