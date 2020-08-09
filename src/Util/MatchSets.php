<?php
namespace Mewz\WCAS\Util;

/**
 * Backward compatibility.
 *
 * @deprecated 1.4.0 Use {@see Matches} instead
 */
class MatchSets extends Matches
{
	/**
	 * @deprecated 1.4.0 Use {@see Matches::match_raw_stock()} or {@see Matches::match_product_stock()} instead
	 *
	 * @param array $attributes
	 * @param null $product
	 *
	 * @return array
	 */
	public static function match_stock($attributes, $product = null)
	{
		if ($product === null) {
			return parent::match_raw_stock($attributes);
		} else {
			return parent::match_product_stock($product, $attributes);
		}
	}
}
