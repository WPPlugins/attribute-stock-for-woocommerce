<?php
namespace Mewz\WCAS;

/**
 * @property Core\Installer $installer
 * @property Core\Loader $loader
 */
class Plugin extends \Mewz\Framework\Plugin
{
	public $version = MEWZ_WCAS_VERSION;
	public $name = MEWZ_WCAS_NAME;
	public $slug = MEWZ_WCAS_SLUG;
	public $prefix = MEWZ_WCAS_PREFIX;
	public $base_file = MEWZ_WCAS_FILE;
	public $base_dir = MEWZ_WCAS_DIR;

	const __LITE = MEWZ_WCAS_LITE;
	const __WPORG_SLUG = MEWZ_WCAS_WPORG_SLUG;
	const __ENVATO_ID = MEWZ_WCAS_ENVATO_ID;

	protected function get_installer()
	{
		return new Core\Installer($this);
	}

	protected function get_loader()
	{
		return new Core\Loader($this);
	}

	public function sale_url($campaign = '')
	{
		if (MEWZ_WCAS_LITE) {
			return $this->with_utm('https://mewz.dev/woocommerce-attribute-stock', 'lite', $campaign);
		}

		return 'https://codecanyon.net/item/woocommerce-attribute-stock/25796765';
	}

	public function support_url()
	{
		return MEWZ_WCAS_LITE
			? 'https://wordpress.org/support/plugin/attribute-stock-for-woocommerce/'
			: 'https://codecanyon.net/item/woocommerce-attribute-stock/25796765/support';
	}

	public function docs_url($uri = '')
	{
		$uri = ltrim((string)$uri, '/');
		return $uri === '' ? 'https://mewz.dev/docs' : 'https://mewz.dev/docs/' . $uri;
	}

	public function upgrade_url($campaign = 'v3-upgrade-notice')
	{
		return $this->with_utm('https://mewz.dev/claim', 'v2-lts', $campaign);
	}

	public function whats_new_url($campaign = 'v3-upgrade-notice')
	{
		return $this->with_utm('https://mewz.dev/whats-new', 'v2-lts', $campaign);
	}

	public function v3_url($hash = '', $campaign = 'v3-upgrade-notice')
	{
		return $this->with_utm('https://mewz.dev/woocommerce-attribute-stock', 'v2-lts', $campaign) . $hash;
	}

	private function with_utm($url, $medium, $campaign = '')
	{
		$params = [
			'utm_source' => 'wp-plugin',
			'utm_medium' => $medium,
		];

		if ($campaign !== '') {
			$params['utm_campaign'] = $campaign;
		}

		return $url . '?' . http_build_query($params, '', '&', PHP_QUERY_RFC3986);
	}

	public function v3_icon_svg($class = '', $style = '')
	{
		$attrs = 'viewBox="24 24 208 208" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"';

		if ($class !== '') {
			$attrs .= ' class="' . esc_attr($class) . '"';
		}

		if ($style !== '') {
			$attrs .= ' style="' . esc_attr($style) . '"';
		}

		return '<svg ' . $attrs . '>'
			. '<path fill="#FF989B" d="M128 83.5 87.91 59.95 82.44 55.7a9 9 0 0 1 3.29-3.3l37.77-21.8a9 9 0 0 1 9 0l37.77 21.8a9 9 0 0 1 3.29 3.3l-5.47 4.25Z"/>'
			. '<path fill="#FE6368" d="M129.2 82l-.1 46.29-1.1 6.32a9 9 0 0 1-4.5-1.21L85.73 111.6a9 9 0 0 1-4.5-7.8V60.2a9 9 0 0 1 1.21-4.5L128 82Z"/>'
			. '<path fill="#E04B50" d="M128 82l45.56-26.3a9 9 0 0 1 1.21 4.5v43.6a9 9 0 0 1-4.5 7.8L132.5 133.4a9 9 0 0 1-4.5 1.21Z"/>'
			. '<path fill="#FFE1E2" d="M74.73 175.7 34.64 152.15 29.17 147.9a9 9 0 0 1 3.29-3.3l37.77-21.8a9 9 0 0 1 9 0l37.77 21.8a9 9 0 0 1 3.29 3.3l-5.47 4.25Z"/>'
			. '<path fill="#FFAEB1" d="M75.93 174.2l-.1 46.29-1.1 6.32a9 9 0 0 1-4.5-1.21L32.46 203.8a9 9 0 0 1-4.5-7.8v-43.6a9 9 0 0 1 1.21-4.5L74.73 174.2Z"/>'
			. '<path fill="#FE7D81" d="M74.73 174.2l45.56-26.3a9 9 0 0 1 1.21 4.5V196a9 9 0 0 1-4.5 7.8L79.23 225.6a9 9 0 0 1-4.5 1.21Z"/>'
			. '<path fill="#FFE1E2" d="M181.27 175.7l-40.09-23.55-5.47-4.25a9 9 0 0 1 3.29-3.3l37.77-21.8a9 9 0 0 1 9 0l37.77 21.8a9 9 0 0 1 3.29 3.3l-5.47 4.25Z"/>'
			. '<path fill="#FFAEB1" d="M182.47 174.2l-.1 46.29-1.1 6.32a9 9 0 0 1-4.5-1.21L139 203.8a9 9 0 0 1-4.5-7.8v-43.6a9 9 0 0 1 1.21-4.5l45.56 26.3Z"/>'
			. '<path fill="#FE7D81" d="M181.27 174.2l45.56-26.3a9 9 0 0 1 1.21 4.5V196a9 9 0 0 1-4.5 7.8l-37.77 21.8a9 9 0 0 1-4.5 1.21Z"/>'
			. '</svg>';
	}
}
