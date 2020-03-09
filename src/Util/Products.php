<?php
namespace Mewz\WCAS\Util;

class Products
{
	/** @var array */
	public static $excluded = [];

	/**
	 * @param \WC_Product $product
	 * @param \WC_Product $parent
	 *
	 * @return bool
	 */
	public static function is_product_excluded(\WC_Product $product, \WC_Product $parent = null)
	{
		$product_id = $product->get_id();

		if (isset(self::$excluded[$product_id])) {
			return self::$excluded[$product_id];
		}

		$excluded = (bool)$product->get_meta('_mewz_wcas_exclude');

		if (!$excluded && $product->get_type() === 'variation') {
			if ($parent === null) {
				$parent = wc_get_product($product->get_parent_id());
			}

			if ($parent) {
				$excluded = (bool)$parent->get_meta('_mewz_wcas_exclude');
			}
		}

		$excluded = apply_filters('mewz_wcas_is_product_excluded', $excluded, $product, $parent);

		self::$excluded[$product_id] = $excluded;

		return $excluded;
	}

	/**
	 * @param \WC_Product $product
	 * @param array $variation
	 *
	 * @return array
	 */
	public static function get_product_attributes(\WC_Product $product, array $variation = null)
	{
		if ($product->get_type() === 'variation') {
			$attributes = $product->get_attributes();

			if ($variation === null && property_exists($product, 'mewz_wcas_variation') && $product->mewz_wcas_variation) {
				$variation = $product->mewz_wcas_variation;
			}

			if ($variation) {
				$variation = Attributes::strip_attribute_prefix($variation);
				$attributes = $attributes ? $variation + $attributes : $variation;
			}
		} else {
			$attributes = [];

			/** @var \WC_Product_Attribute $attribute */
			foreach ($product->get_attributes() as $attribute) {
				$attributes[$attribute->get_id()] = $attribute->get_options();
			}
		}

		return $attributes;
	}
}
