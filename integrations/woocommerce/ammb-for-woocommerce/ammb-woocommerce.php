<?php
/**
 * Plugin Name: AMMB Integration for WooCommerce
 * Plugin URI: https://github.com/AMMBureau/ammbureau
 * Description: A privacy-first foundation for connecting WooCommerce stores to AMMB services.
 * Version: 0.1.0
 * Requires at least: 6.3
 * Requires PHP: 7.4
 * Requires Plugins: woocommerce
 * Author: Africa Muslim Marriage Bureau
 * License: GPL-2.0-or-later
 * License URI: https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain: ammb-for-woocommerce
 *
 * @package AMMBWooCommerce
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'AMMB_WOOCOMMERCE_VERSION', '0.1.0' );
define( 'AMMB_WOOCOMMERCE_FILE', __FILE__ );

add_action(
	'plugins_loaded',
	static function () {
		if ( ! class_exists( 'WooCommerce' ) ) {
			add_action(
				'admin_notices',
				static function () {
					if ( current_user_can( 'activate_plugins' ) ) {
						echo '<div class="notice notice-warning"><p>' .
							esc_html__( 'AMMB WooCommerce Integration requires WooCommerce to be installed and active.', 'ammb-for-woocommerce' ) .
							'</p></div>';
					}
				}
			);
			return;
		}

		require_once __DIR__ . '/includes/class-plugin.php';
		\AMMB\WooCommerce\Plugin::init();
	}
);
