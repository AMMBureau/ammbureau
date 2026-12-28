<?php
/**
 * Core plugin bootstrap and privacy-first public call-to-action.
 *
 * @package AMMBConnect
 */

namespace AMMB\Connect;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Registers the local-only plugin shell.
 */
final class Plugin {
	const OPTION_NAME = 'ammb_connect_settings';

	/**
	 * Register WordPress hooks.
	 *
	 * @return void
	 */
	public static function init() {
		add_action( 'init', array( __CLASS__, 'register_shortcodes' ) );
		add_action( 'init', array( __CLASS__, 'register_blocks' ) );
		add_action( 'admin_menu', array( __CLASS__, 'register_settings_page' ) );
		add_action( 'admin_init', array( __CLASS__, 'register_settings' ) );
	}

	/**
	 * Register the public shortcode.
	 *
	 * @return void
	 */
	public static function register_shortcodes() {
		add_shortcode( 'ammb_connect', array( __CLASS__, 'render_shortcode' ) );
	}

	/**
	 * Register the server-rendered Gutenberg portal block.
	 *
	 * @return void
	 */
	public static function register_blocks() {
		register_block_type(
			__DIR__ . '/../blocks/portal',
			array( 'render_callback' => array( __CLASS__, 'render_block' ) )
		);
	}

	/**
	 * Render the block through the same escaped public presentation as the shortcode.
	 *
	 * @param array $attributes Block attributes.
	 * @return string
	 */
	public static function render_block( $attributes = array() ) {
		return self::render_shortcode( $attributes );
	}

	/**
	 * Register a minimal settings page.
	 *
	 * @return void
	 */
	public static function register_settings_page() {
		add_options_page(
			__( 'AMMB Connect', 'ammb-connect' ),
			__( 'AMMB Connect', 'ammb-connect' ),
			'manage_options',
			'ammb-connect',
			array( __CLASS__, 'render_settings_page' )
		);
	}

	/**
	 * Register settings with a strict HTTPS host allowlist.
	 *
	 * Site operators may extend the allowlist from trusted site configuration.
	 *
	 * @return void
	 */
	public static function register_settings() {
		register_setting(
			'ammb_connect',
			self::OPTION_NAME,
			array(
				'type'              => 'array',
				'sanitize_callback' => array( __CLASS__, 'sanitize_settings' ),
				'default'           => array(),
			)
		);

		add_settings_section(
			'ammb_connect_general',
			__( 'Public portal link', 'ammb-connect' ),
			array( __CLASS__, 'render_settings_description' ),
			'ammb-connect'
		);

		add_settings_field(
			'portal_url',
			__( 'AMMB portal URL', 'ammb-connect' ),
			array( __CLASS__, 'render_portal_url_field' ),
			'ammb-connect',
			'ammb_connect_general'
		);
	}

	/**
	 * Validate settings. Arbitrary external hosts are rejected.
	 *
	 * @param mixed $input Submitted settings.
	 * @return array
	 */
	public static function sanitize_settings( $input ) {
		$input = is_array( $input ) ? $input : array();
		$url   = isset( $input['portal_url'] ) && is_string( $input['portal_url'] ) ? esc_url_raw( trim( $input['portal_url'] ) ) : '';
		$parts = $url ? wp_parse_url( $url ) : array();
		$host  = isset( $parts['host'] ) ? strtolower( $parts['host'] ) : '';
		$hosts = apply_filters( 'ammb_connect_allowed_portal_hosts', array() );
		$hosts = is_array( $hosts ) ? array_map( 'strtolower', array_filter( $hosts, 'is_string' ) ) : array();

		if (
			! $url ||
			! isset( $parts['scheme'] ) ||
			'https' !== strtolower( $parts['scheme'] ) ||
			! $host ||
			isset( $parts['user'] ) ||
			isset( $parts['pass'] ) ||
			( isset( $parts['port'] ) && 443 !== (int) $parts['port'] ) ||
			! in_array( $host, $hosts, true )
		) {
			$url = '';
			add_settings_error(
				self::OPTION_NAME,
				'ammb_connect_invalid_portal_url',
				__( 'The portal URL was not saved. Configure an approved HTTPS host in trusted site code first.', 'ammb-connect' )
			);
		}

		return array( 'portal_url' => $url );
	}

	/**
	 * Render settings guidance.
	 *
	 * @return void
	 */
	public static function render_settings_description() {
		echo '<p>' . esc_html__( 'This early connector stores only a public portal link. It makes no external requests and does not connect member accounts.', 'ammb-connect' ) . '</p>';
		echo '<p>' . esc_html__( 'An approved host must be added through the ammb_connect_allowed_portal_hosts filter in trusted site configuration before a link can be saved.', 'ammb-connect' ) . '</p>';
	}

	/**
	 * Render the portal URL setting.
	 *
	 * @return void
	 */
	public static function render_portal_url_field() {
		$settings = get_option( self::OPTION_NAME, array() );
		$url      = self::get_allowed_portal_url( $settings );
		printf(
			'<input class="regular-text" type="url" name="%1$s[portal_url]" value="%2$s" placeholder="https://portal.example.org" autocomplete="url" />',
			esc_attr( self::OPTION_NAME ),
			esc_attr( $url )
		);
	}

	/**
	 * Render the settings screen.
	 *
	 * @return void
	 */
	public static function render_settings_page() {
		if ( ! current_user_can( 'manage_options' ) ) {
			return;
		}
		?>
		<div class="wrap">
			<h1><?php echo esc_html__( 'AMMB Connect', 'ammb-connect' ); ?></h1>
			<?php settings_errors(); ?>
			<form action="options.php" method="post">
				<?php
				settings_fields( 'ammb_connect' );
				do_settings_sections( 'ammb-connect' );
				submit_button();
				?>
			</form>
		</div>
		<?php
	}

	/**
	 * Return a portal URL only when it still matches the trusted HTTPS host list.
	 * Revalidation protects against direct database edits and stale configuration.
	 *
	 * @param mixed $settings Stored plugin settings.
	 * @return string
	 */
	private static function get_allowed_portal_url( $settings ) {
		if ( ! is_array( $settings ) || empty( $settings['portal_url'] ) || ! is_string( $settings['portal_url'] ) ) {
			return '';
		}

		$url   = esc_url( $settings['portal_url'] );
		$parts = $url ? wp_parse_url( $url ) : array();
		$host  = isset( $parts['host'] ) ? strtolower( $parts['host'] ) : '';
		$hosts = apply_filters( 'ammb_connect_allowed_portal_hosts', array() );
		$hosts = is_array( $hosts ) ? array_map( 'strtolower', array_filter( $hosts, 'is_string' ) ) : array();

		if (
			! $url ||
			! isset( $parts['scheme'] ) ||
			'https' !== strtolower( $parts['scheme'] ) ||
			! $host ||
			isset( $parts['user'] ) ||
			isset( $parts['pass'] ) ||
			( isset( $parts['port'] ) && 443 !== (int) $parts['port'] ) ||
			! in_array( $host, $hosts, true )
		) {
			return '';
		}

		return $url;
	}

	/**
	 * Accept only bounded strings for public-facing shortcode and block text.
	 * Invalid types and oversized values fall back to the safe translated copy.
	 * Escaping remains the responsibility of the output context.
	 *
	 * @param mixed  $value    Supplied attribute value.
	 * @param string $fallback Safe fallback copy.
	 * @param int    $max_bytes Maximum accepted UTF-8 byte length.
	 * @return string
	 */
	private static function normalize_public_text( $value, $fallback, $max_bytes ) {
		if ( ! is_string( $value ) ) {
			return $fallback;
		}

		$value = trim( $value );
		if ( 1 !== preg_match( '//u', $value ) ) {
			return $fallback;
		}
		if ( '' === $value || strlen( $value ) > $max_bytes || 1 === preg_match( '/[\p{Cc}\x{061C}\x{200E}\x{200F}\x{202A}-\x{202E}\x{2066}-\x{2069}\p{Zl}\p{Zp}]/u', $value ) ) {
			return $fallback;
		}

		return $value;
	}

	/**
	 * Render the public call-to-action.
	 *
	 * @param array $attributes Shortcode attributes.
	 * @return string
	 */
	public static function render_shortcode( $attributes = array() ) {
		$attributes = shortcode_atts(
			array(
				'title'   => __( 'Africa Muslim Marriage Bureau', 'ammb-connect' ),
				'message' => __( 'AMMB is developing a trusted, consent-led marriage-introduction ecosystem. Member services are not yet available through this website.', 'ammb-connect' ),
				'label'   => __( 'Visit AMMB', 'ammb-connect' ),
			),
			$attributes,
			'ammb_connect'
		);

		$attributes['title']   = self::normalize_public_text( $attributes['title'], __( 'Africa Muslim Marriage Bureau', 'ammb-connect' ), 240 );
		$attributes['message'] = self::normalize_public_text( $attributes['message'], __( 'AMMB is developing a trusted, consent-led marriage-introduction ecosystem. Member services are not yet available through this website.', 'ammb-connect' ), 1200 );
		$attributes['label']   = self::normalize_public_text( $attributes['label'], __( 'Visit AMMB', 'ammb-connect' ), 120 );

		$settings = get_option( self::OPTION_NAME, array() );
		$url      = self::get_allowed_portal_url( $settings );

		ob_start();
		?>
		<section class="ammb-connect" aria-label="<?php echo esc_attr( $attributes['title'] ); ?>">
			<h2><?php echo esc_html( $attributes['title'] ); ?></h2>
			<p><?php echo esc_html( $attributes['message'] ); ?></p>
			<?php if ( $url ) : ?>
				<p><a href="<?php echo esc_url( $url ); ?>" rel="noopener noreferrer"><?php echo esc_html( $attributes['label'] ); ?></a></p>
			<?php endif; ?>
		</section>
		<?php
		return (string) ob_get_clean();
	}
}
