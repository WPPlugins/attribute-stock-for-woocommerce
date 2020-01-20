<?php
namespace Mewz\WCAS\Util;

use Mewz\WCAS\Models\AttributeStock;

class Orders
{
	const REDUCED_STOCK_META = '_mewz_wcas_reduced_stock';

	/**
	 * @param int|\WC_Order $order
	 * @param string $operation 'reduce', 'restore' or 'sync'
	 *
	 * @return bool
	 */
	public static function update_order_attribute_stock($order, $operation = 'reduce')
	{
		if (!in_array($operation, ['reduce', 'restore', 'sync'])) {
			return false;
		}

		if (!$order instanceof \WC_Order && !$order = wc_get_order($order)) {
			return false;
		}

		if (!apply_filters('mewz_wcas_update_order_attribute_stock', true, $order->get_id())) {
			return false;
		}

		/** @var \WC_Order_Item_Product $item */
		foreach ($order->get_items() as $item) {
			self::update_order_item_attribute_stock($item, $operation);
		}

		do_action('mewz_wcas_order_attribute_stock_updated', $order, $operation);

		return true;
	}

	/**
	 * @param int|\WC_Order_Item_Product $order_item
	 * @param string $operation 'reduce', 'restore' or 'sync'
	 * @param float $quantity If set, stock is updated by this amount regardless of whether it
	 *                        has been updated before. Useful for incremental stock updates.
	 *
	 * @return array|bool
	 */
	public static function update_order_item_attribute_stock($order_item, $operation = 'reduce', $quantity = null)
	{
		if (!in_array($operation, ['reduce', 'restore', 'sync'])) {
			return false;
		}

		if (!$order_item instanceof \WC_Order_Item && !$order_item = \WC_Order_Factory::get_order_item($order_item)) {
			return false;
		}

		if (!$order_item->get_id() || $order_item->get_type() !== 'line_item' || !$order_item->get_product_id()) {
			return false;
		}

		if (!apply_filters('mewz_wcas_update_order_attribute_stock', true, $order_item->get_order_id())) {
			return false;
		}

		$product = $order_item->get_product();

		if (!$product || (Mewz_WCAS()->is_pro() && Products::is_product_excluded($product))) {
			return false;
		}

		$reduced_qty = wc_stock_amount(max((float)$order_item->get_meta(self::REDUCED_STOCK_META), 0));

		if ($operation === 'sync') {
			$item_qty = self::get_effective_order_item_quantity($order_item);

			if ($item_qty > $reduced_qty) {
				$operation = 'reduce';
				$quantity = $item_qty - $reduced_qty;
			} elseif ($reduced_qty > $item_qty) {
				$operation = 'restore';
				$quantity = $reduced_qty - $item_qty;
			} else {
				return true;
			}
		}

		$reduce = $operation === 'reduce';
		$update_allowed = $quantity !== null || $reduce !== (bool)$reduced_qty;

		$update_allowed = apply_filters('mewz_wcas_update_order_item_attribute_stock', $update_allowed, $order_item, $operation, $quantity, $reduced_qty);
		if (!$update_allowed) return false;

		$attributes = self::get_order_item_attributes($order_item);
		if (!$attributes) return false;

		$matches = MatchSets::match_stock($attributes);
		$matches = apply_filters('mewz_wcas_order_item_stock_matches', $matches, $order_item, $attributes, $operation, $quantity);
		if (!$matches) return false;

		if ($quantity === null) {
			$quantity = $reduce ? self::get_effective_order_item_quantity($order_item) : $reduced_qty;
		}

		$product_type = $product->get_type();

		foreach ($matches as $match) {
			$stock = AttributeStock::instance($match['stock_id'], 'edit');

			if (!$stock->exists() || !$stock->enabled() || !$stock->has_product_type($product_type)) {
				continue;
			}

			$update_quantity = $quantity * $match['multiplier'];
			$prev_quantity = $stock->quantity();

			if ($reduce) {
				$stock->decrease_quantity($update_quantity);
			} else {
				$stock->increase_quantity($update_quantity);
			}

			$stock->save();

			if ($reduce) {
				do_action('mewz_wcas_trigger_stock_notification', $stock, $prev_quantity);
			}
		}

		$reduced_qty += $reduce ? $quantity : -$quantity;

		if ($reduced_qty > 0) {
			$order_item->update_meta_data(self::REDUCED_STOCK_META, $reduced_qty);
		} else {
			$order_item->delete_meta_data(self::REDUCED_STOCK_META);
		}

		$order_item->save_meta_data();

		do_action('mewz_wcas_order_item_attribute_stock_updated', $order_item, $operation, $reduced_qty);

		return $matches;
	}

	/**
	 * @param int|\WC_Order_Item_Product $order_item
	 *
	 * @return array|false
	 */
	public static function get_order_item_attributes($order_item)
	{
		if (!is_object($order_item)) {
			$order_item = new \WC_Order_Item_Product($order_item);
		} elseif (!$order_item instanceof \WC_Order_Item_Product) {
			return false;
		}

		if (!$order_item->get_id() || !$order_item->get_product_id()) {
			return false;
		}

		$attributes = [];

		// get product attributes
		if ($product = $order_item->get_product()) {
			if ($product->get_type() === 'variation') {
				$attributes = $product->get_attributes();
			} else {
				$attributes = [];

				/** @var \WC_Product_Attribute $attribute */
				foreach ($product->get_attributes() as $attribute) {
					if ($term_ids = $attribute->get_options()) {
						$attributes[$attribute->get_taxonomy()] = $term_ids;
					}
				}
			}
		}

		// merge order item attributes
		foreach ($order_item->get_meta_data() as $meta) {
		    if (strpos($key = $meta->key, 'pa_') === 0) {
		    	$value = $meta->value;

		    	if (!isset($attributes[$key])) {
				    $attributes[$key] = $value;
		    	}
		    	elseif ($value !== '') {
		    		if (!is_array($attributes[$key])) {
					    $attributes[$key] = $value;
		    		} elseif (!in_array($value, $attributes[$key])) {
					    $attributes[$key][] = $value;
		    		}
		    	}
		    }
		}

		return apply_filters('mewz_wcas_order_item_attributes', $attributes, $order_item);
	}

	public static function get_effective_order_item_quantity(\WC_Order_Item $order_item)
	{
		$refunded_qty = $order_item->get_order()->get_qty_refunded_for_item($order_item->get_id()); // returns a negative number

		return wc_stock_amount($order_item->get_quantity() + $refunded_qty);
	}
}
