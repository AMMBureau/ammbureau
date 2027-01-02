<?php
/**
 * Verify AMMB Connect settings remain scoped to each multisite blog.
 *
 * @package AMMBConnect
 */

if ( ! defined( 'ABSPATH' ) || ! is_multisite() || ! class_exists( '\\AMMB\\Connect\\Plugin' ) ) {
	fwrite( STDERR, "AMMB Connect multisite test requires a loaded multisite WordPress runtime.\n" );
	exit( 1 );
}

$sites = get_sites(
	array(
		'number' => 0,
		'fields' => 'ids',
	)
);
if ( count( $sites ) < 2 ) {
	fwrite( STDERR, "AMMB Connect multisite test requires at least two sites.\n" );
	exit( 1 );
}

$site_one = (int) get_current_blog_id();
$site_two = 0;
foreach ( $sites as $site_id ) {
	if ( $site_one !== (int) $site_id ) {
		$site_two = (int) $site_id;
		break;
	}
}
if ( ! $site_two ) {
	fwrite( STDERR, "AMMB Connect multisite test could not identify a second site.\n" );
	exit( 1 );
}

add_filter(
	'ammb_connect_allowed_portal_hosts',
	function ( $hosts ) {
		$hosts[] = 'portal-one.ammb.example';
		$hosts[] = 'portal-two.ammb.example';
		return $hosts;
	}
);

$option_name = \AMMB\Connect\Plugin::OPTION_NAME;
$missing     = new stdClass();
$with_blog   = function ( $blog_id, $callback ) {
	switch_to_blog( $blog_id );
	try {
		return $callback();
	} finally {
		restore_current_blog();
	}
};

$original_one = $with_blog(
	$site_one,
	function () use ( $option_name, $missing ) {
		return get_option( $option_name, $missing );
	}
);
$original_two = $with_blog(
	$site_two,
	function () use ( $option_name, $missing ) {
		return get_option( $option_name, $missing );
	}
);

try {
	$one_output = $with_blog(
		$site_one,
		function () use ( $option_name ) {
			update_option( $option_name, array( 'portal_url' => 'https://portal-one.ammb.example/members' ) );
			return \AMMB\Connect\Plugin::render_shortcode();
		}
	);
	if ( false === strpos( $one_output, 'href="https://portal-one.ammb.example/members"' ) ) {
		throw new RuntimeException( 'Site one did not render its own AMMB portal setting. Output: ' . $one_output );
	}

	$two_before = $with_blog(
		$site_two,
		function () use ( $option_name ) {
			return \AMMB\Connect\Plugin::render_shortcode();
		}
	);
	if ( false !== strpos( $two_before, 'href=' ) ) {
		throw new RuntimeException( 'Site two inherited site one AMMB portal settings. Site IDs: ' . $site_one . ',' . $site_two . '. Output: ' . $two_before . '. Option: ' . wp_json_encode( $with_blog( $site_two, function () use ( $option_name ) { return get_option( $option_name, null ); } ) ) );
	}

	$two_output = $with_blog(
		$site_two,
		function () use ( $option_name ) {
			update_option( $option_name, array( 'portal_url' => 'https://portal-two.ammb.example/members' ) );
			return \AMMB\Connect\Plugin::render_shortcode();
		}
	);
	if ( false === strpos( $two_output, 'href="https://portal-two.ammb.example/members"' ) ||
		false !== strpos( $two_output, 'portal-one.ammb.example' ) ) {
		throw new RuntimeException( 'Site two did not render only its own AMMB portal setting. Output: ' . $two_output );
	}

	$one_again = $with_blog(
		$site_one,
		function () {
			return \AMMB\Connect\Plugin::render_shortcode();
		}
	);
	if ( false === strpos( $one_again, 'portal-one.ammb.example' ) ||
		false !== strpos( $one_again, 'portal-two.ammb.example' ) ) {
		throw new RuntimeException( 'Site one settings were contaminated by site two. Output: ' . $one_again );
	}

	if ( false !== get_site_option( $option_name, false ) ) {
		throw new RuntimeException( 'AMMB Connect unexpectedly wrote a network-wide option.' );
	}
} finally {
	$with_blog(
		$site_one,
		function () use ( $option_name, $original_one, $missing ) {
			if ( $original_one === $missing ) {
				delete_option( $option_name );
			} else {
				update_option( $option_name, $original_one );
			}
		}
	);
	$with_blog(
		$site_two,
		function () use ( $option_name, $original_two, $missing ) {
			if ( $original_two === $missing ) {
				delete_option( $option_name );
			} else {
				update_option( $option_name, $original_two );
			}
		}
	);
}

echo "AMMB Connect multisite per-site settings isolation checks passed.\n";

/* Verify network uninstall clears the plugin option on every site and preserves unrelated options. */
$sentinel_name = 'ammb_connect_multisite_uninstall_sentinel';
foreach ( array( $site_one, $site_two ) as $site_id ) {
	$with_blog(
		$site_id,
		function () use ( $option_name, $sentinel_name ) {
			update_option( $option_name, array( 'portal_url' => 'https://portal-one.ammb.example/members' ) );
			update_option( $sentinel_name, 'preserve-this-site-option' );
		}
	);
}

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	define( 'WP_UNINSTALL_PLUGIN', true );
}
require dirname( __DIR__ ) . '/ammb-connect/uninstall.php';

foreach ( array( $site_one, $site_two ) as $site_id ) {
	$with_blog(
		$site_id,
		function () use ( $option_name, $sentinel_name ) {
			if ( false !== get_option( $option_name, false ) ) {
				throw new RuntimeException( 'AMMB uninstall left its per-site configuration behind.' );
			}
			if ( 'preserve-this-site-option' !== get_option( $sentinel_name, false ) ) {
				throw new RuntimeException( 'AMMB uninstall removed an unrelated per-site option.' );
			}
			delete_option( $sentinel_name );
		}
	);
}

