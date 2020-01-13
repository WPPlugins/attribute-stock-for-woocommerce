<?php
namespace Mewz\WCAS\Actions;

use Mewz\Framework\Base\Action;
use Mewz\WCAS\Models\AttributeStock;

class StockNotifications extends Action
{
	public function __hooks()
	{
		add_filter('mewz_wcas_trigger_stock_notification', [$this, 'trigger_stock_notification'], 10, 2);
		add_filter('mewz_wcas_trigger_no_stock_notification', [$this, 'send_no_stock_email']);
		add_filter('mewz_wcas_trigger_low_stock_notification', [$this, 'send_low_stock_email']);
	}

	public function trigger_stock_notification(AttributeStock $stock, $prev_quantity)
	{
		$stock->set_context('view');

		$quantity = $stock->quantity();
		$low_stock = $stock->low_stock();

		if ($quantity <= $low_stock) {
			$no_stock = (float)get_option('woocommerce_notify_no_stock_amount', 0);

			if ($quantity <= $no_stock && $prev_quantity > $no_stock) {
				if (get_option('woocommerce_notify_no_stock', 'yes') !== 'no') {
					do_action('mewz_wcas_trigger_no_stock_notification', $stock);
				}
			}
			elseif ($quantity <= $low_stock && $prev_quantity > $low_stock) {
				if (get_option('woocommerce_notify_low_stock', 'yes') !== 'no') {
					do_action('mewz_wcas_trigger_low_stock_notification', $stock);
				}
			}
		}

		$stock->reset_context();
	}

	public function send_no_stock_email(AttributeStock $stock)
	{
		$args = [
			'recipient' => get_option('woocommerce_stock_email_recipient'),
			'subject' => '[' . wp_specialchars_decode(get_option('blogname')) . '] ' . __('Attribute out of stock', 'attribute-stock-for-woocommerce'),
			'message' => sprintf(__('%s is out of stock.', 'attribute-stock-for-woocommerce'), $this->get_stock_title($stock)),
			'headers' => '',
			'attachments' => [],
		];

		$args = apply_filters('mewz_wcas_no_stock_email_args', $args, $stock);

		return wp_mail($args['recipient'], $args['subject'], $args['message'], $args['headers'], $args['attachments']);
	}

	public function send_low_stock_email(AttributeStock $stock)
	{
		$quantity = $stock->quantity();

		$args = [
			'recipient' => get_option('woocommerce_stock_email_recipient'),
			'subject' => '[' . wp_specialchars_decode(get_option('blogname')) . '] ' . __('Attribute low in stock', 'attribute-stock-for-woocommerce'),
			'message' => sprintf(_n('%s is low in stock. There is %d left.', '%s is low in stock. There are %d left.', $quantity, 'attribute-stock-for-woocommerce'), $this->get_stock_title($stock), $quantity),
			'headers' => '',
			'attachments' => [],
		];

		$args = apply_filters('mewz_wcas_low_stock_email_args', $args, $stock);

		return wp_mail($args['recipient'], $args['subject'], $args['message'], $args['headers'], $args['attachments']);
	}

	public function get_stock_title(AttributeStock $stock)
	{
		$title = $stock->title();

		if (($sku = trim($stock->sku())) !== '') {
			$title .= " ($sku)";
		}

		return $title;
	}
}
