<?php
/**
 * Standalone regression test for AMMB Connect public text normalization.
 *
 * Run: php tests/test-public-text-normalization.php
 *
 * @package AMMBConnect
 */

define( 'ABSPATH', __DIR__ . '/' );
require_once __DIR__ . '/../includes/class-plugin.php';

$method = new ReflectionMethod( '\\AMMB\\Connect\\Plugin', 'normalize_public_text' );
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
	array( str_repeat( 'x', 33 ), 'safe fallback' ),
	array( '', 'safe fallback' ),
	array( new stdClass(), 'safe fallback' ),
);

foreach ( $cases as $index => $case ) {
	$actual = $normalize( $case[0] );
	if ( $actual !== $case[1] ) {
		fwrite( STDERR, sprintf( "Case %d failed: expected %s, got %s\n", $index, var_export( $case[1], true ), var_export( $actual, true ) ) );
		exit( 1 );
	}
}

echo "AMMB Connect public text normalization: " . count( $cases ) . " cases passed.\n";
