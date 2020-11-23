<?php
namespace Mewz\Framework\Util;

class WooCommerce
{
	public static function get_cache_incr($group)
	{
		return wp_cache_get('wc_' . $group . '_cache_prefix', $group) ?: 0;
	}

	public static function hide_out_of_stock()
	{
	    static $value;

	    if ($value === null) {
	    	$value = wc_string_to_bool(get_option('woocommerce_hide_out_of_stock_items'));
	    }

	    return $value;
	}

	public static function no_stock_amount()
	{
	    static $value;

	    if ($value === null) {
	    	$value = (float)get_option('woocommerce_notify_no_stock_amount', 0);
	    }

	    return $value;
	}

	public static function low_stock_amount()
	{
	    static $value;

	    if ($value === null) {
	    	$value = (float)get_option('woocommerce_notify_low_stock_amount', 2);
	    }

	    return $value;
	}

	public static function stock_format()
	{
	    static $value;

	    if ($value === null) {
	    	$value = get_option('woocommerce_stock_format');
	    }

	    return $value;
	}
}
