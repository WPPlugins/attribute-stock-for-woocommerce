<?php
namespace Mewz\WCAS\Util;

class Products
{
	/** @var bool[] */
	public static $excluded = [];

	/** @var array */
	public static $attributes = [];

	/**
	 * Rudimentary check for if a product is valid for attribute stock
	 *
	 * @param \WC_Product $product
	 * @param bool $allow_variable
	 *
	 * @return bool
	 */
	public static function is_product_valid(\WC_Product $product, $allow_variable = false)
	{
		if ($allow_variable) {
			$valid = !in_array($product->get_type(), ['grouped', 'external']);
		} else {
			$valid = !in_array($product->get_type(), ['variable', 'grouped', 'external']);
		}

	    return $valid && !self::is_product_excluded($product);
	}

	/**
	 * Check if a product is excluded from attribute stock
	 *
	 * @param \WC_Product|int $product
	 * @param \WC_Product $parent
	 *
	 * @return bool
	 */
	public static function is_product_excluded($product, \WC_Product $parent = null)
	{
		if ($product instanceof \WC_Product) {
			$product_id = $product->get_id();
		} else {
			$product_id = (int)$product;
			$product = null;
		}

		if ($product_id > 0) {
			if (isset(self::$excluded[$product_id])) {
				return self::$excluded[$product_id];
			}

			if ($product === null) {
				$product = wc_get_product($product_id);
			}

			$excluded = $product ? (bool)$product->get_meta('_mewz_wcas_exclude') : false;
		} else {
			$excluded = false;
		}

		if (!$product) return false;

		if (!$excluded && $product->get_type() === 'variation' && $parent = $parent ?: $product->get_parent_id()) {
			$excluded = self::is_product_excluded($parent);
		}

		$excluded = apply_filters('mewz_wcas_is_product_excluded', $excluded, $product);

		self::$excluded[$product_id] = $excluded;

		return $excluded;
	}

	/**
	 * Get a list of product attribute data to pass to {@see MatchSets::match_stock()}.
	 *
	 * @param \WC_Product $product
	 * @param array $variation Variation attribute data to merge
	 * @param bool $assoc Key by attribute name instead of ID
	 *
	 * @return array
	 */
	public static function get_product_attributes(\WC_Product $product, $variation = null, $assoc = false)
	{
		$attributes = [];

		if ($product->get_type() === 'variation') {
			if ($parent_id = $product->get_parent_id()) {
				// temporarily cache parent attributes to avoid excessive `wc_get_product()` calls
				if (isset(self::$attributes[$parent_id])) {
					$attributes = self::$attributes[$parent_id];
				}
				elseif ($parent = wc_get_product($parent_id)) {
					// get non-variation attributes from parent product
					/** @var \WC_Product_Attribute $attr */
					foreach ($parent->get_attributes() as $attr) {
						if ($attr->get_id() && !$attr->get_variation() && $terms = $attr->get_options()) {
							$attributes[$attr->get_name()] = $terms;
						}
					}

					self::$attributes[$parent_id] = $attributes;
				}
			}

			// merge variation attributes
			foreach ($product->get_attributes() as $key => $value) {
				$attributes[$key] = $value;
			}

			// get variation attribute data attached to product object
			if ($variation === null && property_exists($product, 'mewz_wcas_variation') && $product->mewz_wcas_variation) {
				$variation = $product->mewz_wcas_variation;
			}

			// merge additional variation attribute data
			if (is_array($variation) && $variation) {
				$attributes = Attributes::strip_attribute_prefix($variation) + $attributes;
			}
		} else {
			// get all attributes assigned to the product
			/** @var \WC_Product_Attribute $attr */
			foreach ($product->get_attributes() as $attr) {
				$attr_id = $attr->get_id();

				if ($attr_id && $terms = $attr->get_options()) {
					$key = $assoc ? $attr->get_name() : $attr_id;
					$attributes[$key] = $terms;
				}
			}
		}

		return apply_filters('mewz_wcas_product_attributes', $attributes, $product, $variation, $assoc);
	}
}
