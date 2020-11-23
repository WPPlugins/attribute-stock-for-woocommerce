<?php
namespace Mewz\WCAS\Compatibility\Components;

use Mewz\WCAS\Util\Limits;

class WCCartStockReducerSessions extends \WC_CSR_Sessions
{
	public $csr;
	public $current_customer_id = 0;
	public $sessions = [];

	public function __construct( $csr = null ) {
		parent::__construct($csr);
		$this->csr = $csr;

		// why do developers use private class properties in distributed open-source plugins
		// as if no one else could possibly ever understand their genius code? 😆
		$reflection = new \ReflectionClass(parent::class);

		foreach (['sessions', 'current_customer_id'] as $prop) {
			$reflection_prop = $reflection->getProperty($prop);
			$reflection_prop->setAccessible(true);
			$this->{$prop} = $reflection_prop->getValue($this);
		}
	}

	public function get_all_cart_items($ignore = false)
	{
		$items = [];

		foreach ($this->sessions as $session_id => $session) {
			if ($ignore && $session_id == $this->current_customer_id) {
				continue;
			}

			$cart = $session->cart;
			if (!$cart) continue;

			foreach ($cart as $item) {
				$key = $item['key'];

				if (!isset($items[$key])) {
					$items[$key] = $item;
				} else {
					$items[$key]['quantity'] += $item['quantity'];
				}
			}
		}

		return $items;
	}

	public function get_cart_attribute_stock_quantities($ignore = false)
	{
		$cache_key = 'csr_cart_stock_quantities_' . ($ignore ? $this->current_customer_id : 0);
		$cache_tags = ['stock'];

		$cache = Mewz_WCAS()->cache->get($cache_key, $cache_tags);
		if ($cache !== null) return $cache;

		$quantities = [];

		foreach ($this->get_all_cart_items($ignore) as $item) {
			$limits = $this->get_cart_item_attribute_stock_limits($item);
			if (!$limits) continue;

			foreach ($limits as $stock_id => $limit) {
				$quantity = $item['quantity'] * $limit['multiplier'];

				if (isset($quantities[$stock_id])) {
					$quantities[$stock_id] += $quantity;
				} else {
					$quantities[$stock_id] = $quantity;
				}
			}
		}

		Mewz_WCAS()->cache->set($cache_key, $quantities, $cache_tags);

		return $quantities;
	}

	public function get_cart_item_attribute_stock_limits($item)
	{
		$product_id = !empty($item['variation_id']) ? $item['variation_id'] : $item['product_id'];

		$product = wc_get_product($product_id);
		if (!$product) return [];

		$variation = !empty($item['variation']) ? $item['variation'] : null;
		$limits = Limits::get_stock_limits($product, $variation);

		return $limits ?: [];
	}
}
