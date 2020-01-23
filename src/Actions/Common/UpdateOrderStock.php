<?php
namespace Mewz\WCAS\Actions\Common;

use Mewz\Framework\Base\Action;
use Mewz\WCAS\Util\Orders;

class UpdateOrderStock extends Action
{
	public function __hooks()
	{
	    add_action('woocommerce_reduce_order_stock', [$this, 'reduce_order_stock']);
	    add_action('woocommerce_restore_order_stock', [$this, 'restore_order_stock']);
	    add_action('woocommerce_ajax_order_items_added', [$this, 'ajax_order_items_added'], 10, 2);
	    add_action('woocommerce_before_delete_order_item', [$this, 'before_delete_order_item']);
	    add_action('woocommerce_before_save_order_items', [$this, 'before_save_order_items'], 10, 2);
	    add_action('woocommerce_refund_created', [$this, 'refund_created'], 10, 2);
		add_filter('woocommerce_hidden_order_itemmeta', [$this, 'hidden_order_itemmeta']);
	}

	public function reduce_order_stock($order)
	{
		Orders::update_order_attribute_stock($order, 'reduce');
	}

	public function restore_order_stock($order)
	{
		Orders::update_order_attribute_stock($order, 'restore');
	}

	public function ajax_order_items_added($added_items, \WC_Order $order)
	{
		if (!$added_items || !apply_filters('mewz_wcas_update_order_attribute_stock', true, $order->get_id())) {
			return;
		}

		/** @var \WC_Order_Item_Product $added_item */
		foreach ($added_items as $added_item) {
			Orders::update_order_item_attribute_stock($added_item, 'reduce');
		}
	}

	public function before_delete_order_item($item_id)
	{
		Orders::update_order_item_attribute_stock($item_id, 'restore');
	}

	public function before_save_order_items($order_id, $item_data)
	{
		if (empty($item_data['order_item_id']) || !apply_filters('mewz_wcas_update_order_attribute_stock', true, $order_id)) {
			return;
		}

		foreach ($item_data['order_item_id'] as $item_id) {
			/** @var \WC_Order_Item_Product $item */
			$item = \WC_Order_Factory::get_order_item((int)$item_id);

			if (!$item || $item->get_type() !== 'line_item' || !$item->meta_exists(Orders::REDUCED_STOCK_META)) {
				continue;
			}

			$prev_qty = $item->get_quantity('edit');
			$item->set_quantity((float)$item_data['order_item_qty'][$item_id]);

			Orders::update_order_item_attribute_stock($item, 'sync');

			$item->set_quantity($prev_qty);
		}
	}

	public function refund_created($refund_id, $args)
	{
	    if (!$refund_id || empty($args['restock_items']) || empty($args['line_items']) || !$order = wc_get_order($args['order_id'])) {
		    return;
	    }

	    if (!apply_filters('mewz_wcas_update_order_attribute_stock', true, $order->get_id())) {
	    	return;
	    }

	    $refunded_items = $args['line_items'];

	    /** @var \WC_Order_Item_Product $item */
		foreach ($order->get_items() as $item_id => $item) {
			if (!isset($refunded_items[$item_id]['qty']) || !$item->meta_exists(Orders::REDUCED_STOCK_META)) {
				continue;
			}

			Orders::update_order_item_attribute_stock($item, 'restore', (float)$refunded_items[$item_id]['qty']);
		}
	}

	public function hidden_order_itemmeta($meta_keys)
	{
		$meta_keys[] = Orders::REDUCED_STOCK_META;

		return $meta_keys;
	}
}
