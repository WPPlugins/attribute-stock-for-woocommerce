<?php
namespace Mewz\Framework\Util;

class WooCommerce
{
	public static function get_cache_incr($group)
	{
		return wp_cache_get('wc_' . $group . '_cache_prefix', $group) ?: 0;
	}
}
