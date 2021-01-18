<?php
namespace Mewz\Framework\Compatibility;

class Multilang
{
	public static function active()
	{
		global $sitepress;

		return (bool)$sitepress;
	}

	public static function get_lang($type = 'current')
	{
		static $lang = [];

		global $sitepress;

		if (!isset($lang[$type])) {
			if ($sitepress) {
				$lang[$type] = $type === 'current' ? $sitepress->get_current_language() : $sitepress->get_default_language();
			} else {
				$lang[$type] = false;
			}
		}

		return $lang[$type];
	}

	public static function set_lang($lang)
	{
		global $sitepress;

		if ($sitepress) {
			static $lang_prop;

			$current_lang = self::get_lang();

			if ($lang === $current_lang) {
				return false;
			}

			if ($lang_prop === null) {
				try {
					$lang_prop = new \ReflectionProperty($sitepress, 'this_lang');
					$lang_prop->setAccessible(true);
				} catch (\ReflectionException $e) {
					return false;
				}
			}

			$lang_prop->setValue($sitepress, $lang);
		}

		return true;
	}

	public static function reset_lang()
	{
	    self::set_lang(self::get_lang());
	}

	public static function get_default_object_id($id, $type)
	{
		static $translated = [];

		global $sitepress;

		$id = (int)$id;

		if (isset($translated[$type][$id])) {
			return $translated[$type][$id];
		}

		$lang = self::get_lang('default');
		if (!$lang) return $id;

		if ($lang === self::get_lang()) {
			return $id;
		}

		if ($sitepress) {
			$translated_id = wpml_object_id_filter($id, $type, true, $lang);
		}

		if (!empty($translated_id)) {
			$translated[$type][$id] = $translated_id;
			$id = $translated_id;
		}

		return $id;
	}

	public static function get_lang_suffix($lang = null, $sep = '-')
	{
		static $suffix = [];

		if ($lang === null) {
			$lang = self::get_lang();
			if (!$lang) return '';
		}

		if (!isset($suffix[$lang])) {
			$suffix[$lang] = $lang && $lang !== self::get_lang('default') ? $sep . $lang : '';
		}

		return $suffix[$lang];
	}

	public static function strip_lang_suffix($slug, $lang = null, $sep = '-')
	{
		$suffix = self::get_lang_suffix($lang, $sep);
		if (!$suffix) return $slug;

		$len = strlen($suffix);

		if (substr($slug, -$len) === $suffix) {
			$slug = substr($slug, 0, -$len);
		}

		return $slug;
	}

	public static function get_default_product(\WC_Product $product)
	{
		static $cache = [];

		$product_id = $product->get_id();

		if (isset($cache[$product_id])) {
			return $cache[$product_id];
		}

		$default_id = self::get_default_object_id($product_id, 'product');

		if ($default_id && $default_id !== $product_id && $default_product = wc_get_product($default_id)) {
			$product = $default_product;
		}

		$cache[$product_id] = $product;

		return $product;
	}

	public static function toggle_term_filters($value)
	{
		global $sitepress;

		if ($sitepress) {
			if ($value) {
				add_filter('get_terms_args', [$sitepress, 'get_terms_args_filter'], 10, 2);
				add_filter('get_term', [$sitepress, 'get_term_adjust_id'], 1);
				add_filter('terms_clauses', [$sitepress, 'terms_clauses'], 10, 3);
			} else {
				remove_filter('get_terms_args', [$sitepress, 'get_terms_args_filter']);
				remove_filter('get_term', [$sitepress, 'get_term_adjust_id'], 1);
				remove_filter('terms_clauses', [$sitepress, 'terms_clauses']);
			}
		}
	}

	public static function toggle_term_id_filter($value)
	{
		global $sitepress, $icl_adjust_id_url_filter_off;

		if ($value === null) {
			return null;
		}

		if ($sitepress) {
			$original = !$icl_adjust_id_url_filter_off;

			if ($value !== $original) {
				$icl_adjust_id_url_filter_off = !$value;
				return $original;
			}
		}

		return null;
	}
}
