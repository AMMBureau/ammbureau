<?php
/**
 * Standalone regression test for AMMB Connect public text normalization.
 *
 * Run: php tests/test-public-text-normalization.php
 *
 * @package AMMBConnect
 */

if ( ! defined( 'ABSPATH' ) ) {
	define( 'ABSPATH', __DIR__ . '/' );
}

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

require_once __DIR__ . '/../includes/class-plugin.php';

/**
 * Verify the public text normalization boundary.
 *
 * @return void
 */
function ammb_connect_test_public_text_normalization() {
	$method = new ReflectionMethod( 'AMMB\\Connect\\Plugin', 'normalize_public_text' );
	$method->setAccessible( true );
	$normalize = static function ( $value, $fallback = 'safe fallback', $max = 32 ) use ( $method ) {
		return $method->invoke( null, $value, $fallback, $max );
	};

	$cases = array(
		array( 'ordinary copy', 'ordinary copy' ),
		array( "line one\nline two", 'safe fallback' ),
		array( "tab\tseparated", 'safe fallback' ),
		array( "embedded\0null", 'safe fallback' ),
		array( "delete\x7fbyte", 'safe fallback' ),
		array( "C1\xC2\x85control", 'safe fallback' ),
		array( "bidi\xE2\x80\xAEoverride", 'safe fallback' ),
		array( "line\xE2\x80\xA8separator", 'safe fallback' ),
		array( "paragraph\xE2\x80\xA9separator", 'safe fallback' ),
		array( "invalid\xC3\x28utf8", 'safe fallback' ),
		array( "truncated\xE2\x82", 'safe fallback' ),
		array( "international\xE2\x80\x8Dname", "international\xE2\x80\x8Dname" ),
		array( str_repeat( 'x', 33 ), 'safe fallback' ),
		array( '', 'safe fallback' ),
		array( new stdClass(), 'safe fallback' ),
	);

	foreach ( $cases as $case ) {
		$actual = $normalize( $case[0] );
		if ( $actual !== $case[1] ) {
			exit( 1 );
		}
	}

	echo 'AMMB Connect public text normalization: ' . count( $cases ) . ' cases passed.' . PHP_EOL;
}

ammb_connect_test_public_text_normalization();
