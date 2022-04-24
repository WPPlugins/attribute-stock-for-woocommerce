<?php
namespace Mewz\WCAS\Util;

class Settings
{
	public static $cache = [];

	/**
	 * @param string $key
	 * @param mixed $default
	 * @param bool $use_cache
	 *
	 * @return mixed
	 */
	public static function get($key, $default = null, $use_cache = false)
	{
		if ($use_cache) {
			if (!isset(self::$cache[$key])) {
				self::$cache[$key] = get_option('mewz_wcas_' . $key, $default);
			}

			return self::$cache[$key];
		} else {
			return get_option('mewz_wcas_' . $key, $default);
		}
	}

	public static function limit_product_stock($use_cache = false)
	{
	    return self::get('limit_product_stock', 'auto', $use_cache);
	}

	public static function allow_backorders($use_cache = false)
	{
	    return self::get('allow_backorders', 'no', $use_cache);
	}

	public static function outofstock_variations($use_cache = false)
	{
	    return self::get('outofstock_variations', 'outofstock', $use_cache);
	}

	public static function unmatched_any_variations($use_cache = false)
	{
	    return self::get('unmatched_any_variations', 'no', $use_cache);
	}

	public static function trigger_product_stock_actions($use_cache = false)
	{
	    return self::get('trigger_product_stock_actions', 'yes', $use_cache);
	}
}
