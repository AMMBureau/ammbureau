<?php
/**
 * Runtime acceptance smoke test for the AMMB WooCommerce plugin.
 *
 * @package AMMBWooCommerce
 */

if ( ! defined( 'ABSPATH' ) || ! class_exists( 'WooCommerce' ) ) {
	fwrite( STDERR, "AMMB WooCommerce runtime requires a real WordPress and WooCommerce installation.\n" );
	exit( 1 );
}

if ( ! class_exists( '\\AMMB\\WooCommerce\\Plugin' ) ) {
	fwrite( STDERR, "AMMB WooCommerce plugin bootstrap did not load.\n" );
	exit( 1 );
}

$admin = get_user_by( 'login', 'ammb-woocommerce-runtime-admin' );
if ( ! $admin ) {
	$admin_id = wp_insert_user(
		array(
			'user_login' => 'ammb-woocommerce-runtime-admin',
			'user_pass'  => wp_generate_password( 32, true, true ),
			'user_email' => 'ammb-woocommerce-runtime-admin@example.invalid',
			'role'       => 'administrator',
		)
	);
	if ( is_wp_error( $admin_id ) ) {
		fwrite( STDERR, "Could not create disposable WooCommerce runtime administrator.\n" );
		exit( 1 );
	}
} else {
	$admin_id = (int) $admin->ID;
}
wp_set_current_user( $admin_id );

if ( ! current_user_can( 'manage_woocommerce' ) ) {
	fwrite( STDERR, "Disposable administrator does not have the WooCommerce management capability.\n" );
	exit( 1 );
}

// Verify a lower-privilege user cannot register or render the WooCommerce page.
$subscriber = get_user_by( 'login', 'ammb-woocommerce-runtime-subscriber' );
if ( ! $subscriber ) {
	$subscriber_id = wp_insert_user(
		array(
			'user_login' => 'ammb-woocommerce-runtime-subscriber',
			'user_pass'  => wp_generate_password( 32, true, true ),
			'user_email' => 'ammb-woocommerce-runtime-subscriber@example.invalid',
			'role'       => 'subscriber',
		)
	);
	if ( is_wp_error( $subscriber_id ) ) {
		fwrite( STDERR, "Could not create disposable lower-privilege runtime user.\n" );
		exit( 1 );
	}
} else {
	$subscriber_id = (int) $subscriber->ID;
}
wp_set_current_user( $subscriber_id );
if ( current_user_can( 'manage_woocommerce' ) ) {
	fwrite( STDERR, "Subscriber unexpectedly has WooCommerce management capability.\n" );
	exit( 1 );
}
global $submenu;
if ( ! is_array( $submenu ) ) {
	$submenu = array();
}
unset( $submenu['woocommerce'] );
\AMMB\WooCommerce\Plugin::register_admin_page();
if ( ! empty( $submenu['woocommerce'] ) ) {
	fwrite( STDERR, "Lower-privilege user unexpectedly received the AMMB WooCommerce submenu.\n" );
	exit( 1 );
}
ob_start();
\AMMB\WooCommerce\Plugin::render_admin_page();
$denied_output = ob_get_clean();
if ( '' !== $denied_output ) {
	fwrite( STDERR, "Lower-privilege user received AMMB WooCommerce admin output.\n" );
	exit( 1 );
}
wp_set_current_user( $admin_id );

// Invoke the real plugin registration callback under an authenticated admin
// context and verify WordPress registers the expected WooCommerce submenu.
\AMMB\WooCommerce\Plugin::register_admin_page();
$registered = false;
foreach ( isset( $submenu['woocommerce'] ) ? $submenu['woocommerce'] : array() as $item ) {
	if ( isset( $item[2] ) && 'ammb-for-woocommerce' === $item[2] ) {
		$registered = true;
		break;
	}
}
if ( ! $registered ) {
	fwrite( STDERR, "AMMB WooCommerce integration submenu was not registered in WordPress.\n" );
	exit( 1 );
}

ob_start();
\AMMB\WooCommerce\Plugin::render_admin_page();
$output = ob_get_clean();
foreach (
	array(
		'AMMB Integration',
		'API connection: not configured',
		'Webhook receiver: disabled',
		'Order and customer synchronization: disabled',
		'Credentials: none stored by this plugin',
		'MAC vault',
	) as $expected
) {
	if ( false === strpos( $output, $expected ) ) {
		fwrite( STDERR, "Missing honest runtime readiness statement: " . $expected . "\n" );
		exit( 1 );
	}
}

if (
	false !== strpos( $output, 'wp_remote_' ) ||
	false !== strpos( $output, 'Authorization:' ) ||
	false !== strpos( $output, 'client_secret' )
) {
	fwrite( STDERR, "Unexpected network or credential material appeared in the WooCommerce admin output.\n" );
	exit( 1 );
}

// The integration must not create credential or customer/order options merely
// by loading its admin page. Its only current responsibility is local status.
foreach ( wp_load_alloptions() as $option_name => $option_value ) {
	if ( 0 === strpos( $option_name, 'ammb_woocommerce_secret' ) ||
		0 === strpos( $option_name, 'ammb_woocommerce_customer' ) ||
		0 === strpos( $option_name, 'ammb_woocommerce_order' ) ) {
		fwrite( STDERR, "Unexpected AMMB WooCommerce credential or customer/order option was persisted.\n" );
		exit( 1 );
	}
}

echo "AMMB WooCommerce real WordPress/WooCommerce runtime checks passed.\n";
