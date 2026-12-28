<?php
/**
 * Local-only WooCommerce integration foundation.
 *
 * @package AMMBWooCommerce
 */

namespace AMMB\WooCommerce;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Registers an informational admin screen without connecting to AMMB services.
 */
final class Plugin {
	/**
	 * Register local admin hooks.
	 *
	 * @return void
	 */
	public static function init() {
		add_action( 'admin_menu', array( __CLASS__, 'register_admin_page' ) );
	}

	/**
	 * Add an administrator-only page beneath WooCommerce.
	 *
	 * @return void
	 */
	public static function register_admin_page() {
		add_submenu_page(
			'woocommerce',
			__( 'AMMB Integration', 'ammb-for-woocommerce' ),
			__( 'AMMB Integration', 'ammb-for-woocommerce' ),
			'manage_woocommerce',
			'ammb-for-woocommerce',
			array( __CLASS__, 'render_admin_page' )
		);
	}

	/**
	 * Render an honest readiness notice. No credentials or customer data are read.
	 *
	 * @return void
	 */
	public static function render_admin_page() {
		if ( ! current_user_can( 'manage_woocommerce' ) ) {
			return;
		}
		?>
		<div class="wrap">
			<h1><?php echo esc_html__( 'AMMB Integration', 'ammb-for-woocommerce' ); ?></h1>
			<p><?php echo esc_html__( 'This is an early local-only integration foundation. Store connection and synchronization are not available yet.', 'ammb-for-woocommerce' ); ?></p>
			<ul>
				<li><?php echo esc_html__( 'AMMB API connection: not configured', 'ammb-for-woocommerce' ); ?></li>
				<li><?php echo esc_html__( 'Webhook receiver: disabled', 'ammb-for-woocommerce' ); ?></li>
				<li><?php echo esc_html__( 'Order and customer synchronization: disabled', 'ammb-for-woocommerce' ); ?></li>
				<li><?php echo esc_html__( 'Credentials: none stored by this plugin', 'ammb-for-woocommerce' ); ?></li>
			</ul>
			<p><?php echo esc_html__( 'Future connection credentials must be provisioned and rotated through the AMMB MAC vault. Do not paste secrets into WordPress settings.', 'ammb-for-woocommerce' ); ?></p>
		</div>
		<?php
	}
}
