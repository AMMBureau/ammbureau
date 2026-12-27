<?php
/**
 * Minimal bootstrap smoke test using WordPress function stubs.
 *
 * @package AMMBConnect
 */

if ( ! defined( 'ABSPATH' ) && 'cli' !== PHP_SAPI ) {
	exit;
}

if ( ! defined( 'ABSPATH' ) ) {
	define( 'ABSPATH', __DIR__ . '/' );
}

$GLOBALS['ammb_test_hooks']         = array();
$GLOBALS['ammb_test_shortcodes']    = array();
$GLOBALS['ammb_test_blocks']        = array();
$GLOBALS['ammb_test_settings']      = array();
$GLOBALS['ammb_test_allowed_hosts'] = array( 'portal.ammb.example' );

/**
 * Stub the WordPress translation function.
 *
 * @param string      $text   Text to translate.
 * @param string|null $domain Translation domain.
 * @return string
 */
function __( $text, $domain = null ) {
	unset( $domain );
	return $text;
}

/**
 * Stub shortcode attribute merging.
 *
 * @param array  $pairs    Default attributes.
 * @param array  $atts     Supplied attributes.
 * @param string $shortcode Shortcode tag.
 * @return array
 */
function shortcode_atts( $pairs, $atts, $shortcode = '' ) {
	unset( $shortcode );
	return array_merge( $pairs, is_array( $atts ) ? $atts : array() );
}

/**
 * Stub WordPress option retrieval.
 *
 * @param string $name     Option name.
 * @param mixed  $fallback Fallback value.
 * @return mixed
 */
function get_option( $name, $fallback = false ) {
	return isset( $GLOBALS['ammb_test_settings'][ $name ] ) ? $GLOBALS['ammb_test_settings'][ $name ] : $fallback;
}

/**
 * Stub HTML escaping.
 *
 * @param string $value Value to escape.
 * @return string
 */
function esc_html( $value ) {
	if ( ! is_string( $value ) ) {
		throw new TypeError( 'esc_html test stub expects a string.' );
	}
	return htmlspecialchars( $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8' );
}

/**
 * Stub attribute escaping.
 *
 * @param string $value Value to escape.
 * @return string
 */
function esc_attr( $value ) {
	return esc_html( $value );
}

/**
 * Stub URL escaping.
 *
 * @param string $value Value to escape.
 * @return string
 */
function esc_url( $value ) {
	return filter_var( (string) $value, FILTER_VALIDATE_URL ) ? (string) $value : '';
}

/**
 * Stub raw URL sanitization.
 *
 * @param string $value URL value.
 * @return string
 */
function esc_url_raw( $value ) {
	return filter_var( (string) $value, FILTER_VALIDATE_URL ) ? (string) $value : '';
}

/**
 * Stub settings error collection.
 *
 * @param string $setting Setting name.
 * @param string $code    Error code.
 * @param string $message Error message.
 * @return void
 */
function add_settings_error( $setting, $code, $message ) {
	unset( $setting, $code, $message );
}

/**
 * Stub WordPress URL parsing.
 *
 * @param string $url URL to parse.
 * @return array|false
 */
function wp_parse_url( $url ) {
	// This is the local implementation behind the WordPress parser stub.
	// phpcs:ignore WordPress.WP.AlternativeFunctions.parse_url_parse_url -- Test stub delegates to PHP's parser.
	return parse_url( $url );
}

/**
 * Stub the plugin's host allowlist filter.
 *
 * @param string $tag   Filter name.
 * @param mixed  $value Filter value.
 * @return mixed
 */
function apply_filters( $tag, $value ) {
	return 'ammb_connect_allowed_portal_hosts' === $tag ? $GLOBALS['ammb_test_allowed_hosts'] : $value;
}

/**
 * Stub action registration.
 *
 * @param string   $hook     Hook name.
 * @param callable $callback Callback.
 * @return void
 */
function add_action( $hook, $callback ) {
	unset( $callback );
	$GLOBALS['ammb_test_hooks'][] = $hook;
}

/**
 * Stub shortcode registration.
 *
 * @param string   $tag      Shortcode tag.
 * @param callable $callback Callback.
 * @return void
 */
function add_shortcode( $tag, $callback ) {
	$GLOBALS['ammb_test_shortcodes'][ $tag ] = $callback;
}

/**
 * Stub dynamic block registration.
 *
 * @param string $name Block name or metadata path.
 * @param array  $args Registration arguments.
 * @return void
 */
function register_block_type( $name, $args = array() ) {
	$GLOBALS['ammb_test_blocks'][ $name ] = $args;
}

require_once dirname( __DIR__ ) . '/ammb-connect/includes/class-plugin.php';

\AMMB\Connect\Plugin::init();
\AMMB\Connect\Plugin::register_shortcodes();
\AMMB\Connect\Plugin::register_blocks();

if ( ! in_array( 'init', $GLOBALS['ammb_test_hooks'], true ) ) {
	error_log( 'Missing init hook.' );
	exit( 1 );
}

if ( ! in_array( 'admin_menu', $GLOBALS['ammb_test_hooks'], true ) ) {
	error_log( 'Missing admin_menu hook.' );
	exit( 1 );
}

if ( ! in_array( 'admin_init', $GLOBALS['ammb_test_hooks'], true ) ) {
	error_log( 'Missing admin_init hook.' );
	exit( 1 );
}

if ( ! isset( $GLOBALS['ammb_test_shortcodes']['ammb_connect'] ) ) {
	error_log( 'Missing ammb_connect shortcode.' );
	exit( 1 );
}

$block_path = dirname( __DIR__ ) . '/ammb-connect/includes/../blocks/portal';
if ( ! isset( $GLOBALS['ammb_test_blocks'][ $block_path ]['render_callback'] ) || ! is_callable( $GLOBALS['ammb_test_blocks'][ $block_path ]['render_callback'] ) ) {
	error_log( 'Missing AMMB portal Gutenberg block registration or render callback.' );
	exit( 1 );
}

$metadata_path = dirname( __DIR__ ) . '/ammb-connect/blocks/portal/block.json';
// phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- Reads a local test fixture, not a remote URL.
$metadata = json_decode( file_get_contents( $metadata_path ), true );
if ( ! is_array( $metadata ) || 'ammb-connect/portal' !== $metadata['name'] || 'file:./index.js' !== $metadata['editorScript'] ) {
	error_log( 'Invalid AMMB portal Gutenberg block metadata.' );
	exit( 1 );
}

// Block and shortcode attributes are untrusted; arrays/objects must never reach escaping APIs.
$invalid_attributes_output = \AMMB\Connect\Plugin::render_shortcode(
	array(
		'title'   => array( 'unexpected' ),
		'message' => new stdClass(),
		'label'   => array( 'unexpected' ),
	)
);
if (
	false === strpos( $invalid_attributes_output, '<h2>Africa Muslim Marriage Bureau</h2>' ) ||
	false === strpos( $invalid_attributes_output, 'AMMB is developing a trusted, consent-led marriage-introduction ecosystem.' )
) {
	error_log( 'AMMB Connect did not replace non-string public attributes with safe defaults.' );
	exit( 1 );
}

$oversized_attributes_output = \AMMB\Connect\Plugin::render_block(
	array(
		'title'   => str_repeat( 'A', 241 ),
		'message' => str_repeat( 'B', 1201 ),
		'label'   => str_repeat( 'C', 121 ),
	)
);
if (
	false === strpos( $oversized_attributes_output, '<h2>Africa Muslim Marriage Bureau</h2>' ) ||
	false === strpos( $oversized_attributes_output, 'AMMB is developing a trusted, consent-led marriage-introduction ecosystem.' )
) {
	error_log( 'AMMB Connect did not bound oversized public attributes.' );
	exit( 1 );
}

// Portal settings accept only an exact trusted HTTPS host and reject URL authority tricks.
$portal_cases = array(
	array( array( 'portal_url' => 'https://portal.ammb.example/member' ), 'https://portal.ammb.example/member' ),
	array( array( 'portal_url' => 'http://portal.ammb.example/member' ), '' ),
	array( array( 'portal_url' => 'https://portal.ammb.example:8443/member' ), '' ),
	array( array( 'portal_url' => 'https://user@portal.ammb.example/member' ), '' ),
	array( array( 'portal_url' => 'https://portal.ammb.example.attacker.invalid/member' ), '' ),
	array( array( 'portal_url' => 'https://attacker.invalid/member' ), '' ),
	array( array( 'portal_url' => array( 'https://portal.ammb.example' ) ), '' ),
	array( 'not-an-array', '' ),
);
foreach ( $portal_cases as $case ) {
	$actual = \\AMMB\\Connect\\Plugin::sanitize_settings( $case[0] );
	if ( ! isset( $actual['portal_url'] ) || $case[1] !== $actual['portal_url'] ) {
		error_log( 'AMMB Connect portal URL allowlist validation failed.' );
		exit( 1 );
	}
}

echo "AMMB Connect bootstrap, Gutenberg block, attribute-boundary and portal URL settings tests passed.\n";