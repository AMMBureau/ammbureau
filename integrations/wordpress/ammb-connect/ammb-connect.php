<?php
/**
 * Plugin Name: AMMB Connect
 * Plugin URI: https://github.com/AMMBureau/ammbureau
 * Description: A privacy-first WordPress connection point for Africa Muslim Marriage Bureau.
 * Version: 0.1.0
 * Requires at least: 6.3
 * Requires PHP: 7.4
 * Author: Africa Muslim Marriage Bureau
 * Author URI: https://github.com/AMMBureau
 * License: GPL-2.0-or-later
 * License URI: https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain: ammb-connect
 *
 * @package AMMBConnect
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'AMMB_CONNECT_VERSION', '0.1.0' );
define( 'AMMB_CONNECT_FILE', __FILE__ );

require_once __DIR__ . '/includes/class-plugin.php';

\AMMB\Connect\Plugin::init();
