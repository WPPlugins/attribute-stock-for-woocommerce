<?php
namespace Mewz\WCAS\Components;

use Mewz\QueryBuilder\DB;
use Mewz\WCAS\Models\AttributeStock;

require_once WC_ABSPATH . 'includes/admin/reports/class-wc-report-stock.php';

class AttributeStockReport extends \WC_Report_Stock
{
	public $type;

	public function get_columns()
	{
		return apply_filters('mewz_wcas_stock_report_columns', [
			'title' => __('Title', 'attribute-stock-for-woocommerce'),
			'sku' => __('SKU', 'attribute-stock-for-woocommerce'),
			'quantity' => __('Stock', 'attribute-stock-for-woocommerce'),
			'wc_actions' => __('Actions', 'attribute-stock-for-woocommerce'),
		], $this);
	}

	public function get_items($current_page, $per_page)
	{
		global $wpdb;

		$query = DB::table($wpdb->posts, 'p')
			->select('p.ID id', 'p.post_title title', 'p.post_excerpt sku', '0+pm_quantity.meta_value quantity')
			->left_join($wpdb->postmeta, 'pm_quantity')->on('pm_quantity.post_id = p.ID AND pm_quantity.meta_key = ?', '_quantity')
			->where('p.post_type', 'mewz_attribute_stock')
			->where('p.post_status', 'publish')
			->asc('p.post_title');

		if (in_array($this->type, ['low_in_stock', 'most_stocked'])) {
			$low_stock_default = max((float)get_option('woocommerce_notify_low_stock_amount'), 1);
			$low_stock_query = 'IF(CHAR_LENGTH(pm_low_stock.meta_value), pm_low_stock.meta_value, ' . $low_stock_default . ')';

			$query->left_join($wpdb->postmeta, 'pm_low_stock')->on('pm_low_stock.post_id = p.ID AND pm_low_stock.meta_key = ?', '_low_stock');

			if ($this->type === 'low_in_stock') {
				$out_of_stock = max((float)get_option('woocommerce_notify_no_stock_amount'), 0);

				$query->where('0+pm_quantity.meta_value <= ' . $low_stock_query);
				$query->where('0+pm_quantity.meta_value', '>', $out_of_stock);
			} else {
				$query->where('0+pm_quantity.meta_value > ' . $low_stock_query);
			}
		} elseif ($this->type === 'out_of_stock') {
			$out_of_stock = max((float)get_option('woocommerce_notify_no_stock_amount'), 0);

			$query->where('0+pm_quantity.meta_value', '<=', $out_of_stock);
		}

		$query = apply_filters('mewz_wcas_stock_report_query', $query, $this, $current_page, $per_page);

		$this->max_items = $query->count();
		$this->items = $query->page($current_page, $per_page);
	}

	public function column_default($row, $column)
	{
		$output = '';

		switch ($column) {
			case 'title':
				$output = esc_html($row['title']);
				break;

			case 'sku':
				$output = esc_html($row['sku']);
				break;

			case 'quantity':
				$output = $row['quantity'];
				break;

			case 'wc_actions':
				$stock = new AttributeStock($row['id'], 'object');
				$referer = ['_wp_http_referer' => urlencode($_SERVER['REQUEST_URI'])];

				$output = '<a class="button tips edit" href="' . esc_url($stock->edit_url($referer)) . '" data-tip="' . esc_attr(__('Edit attribute stock', 'attribute-stock-for-woocommerce')) . '">' . __('Edit', 'woocommerce') . '</a>';
				break;
		}

		echo apply_filters('mewz_wcas_stock_report_column_output', $output, $column, $row, $this);
	}

	public function output_report($type = null)
	{
		if ($type === null) {
			throw new \InvalidArgumentException('Report type must be specified.');
		}

		$this->type = $type;
		$this->prepare_items();

		echo '<div id="poststuff" class="woocommerce-reports-wide mewz-wcas-stock-report ' . esc_attr($this->type) . '">';
		$this->display();
		echo '</div>';
	}

	public function no_items()
	{
		$text = '';

		switch ($this->type) {
			case 'low_in_stock':
				$text = esc_html__('No low in stock attributes found.', 'attribute-stock-for-woocommerce');
				break;

			case 'out_of_stock':
				$text = esc_html__('No out of stock attributes found.', 'attribute-stock-for-woocommerce');
				break;

			case 'most_stocked':
				$text = esc_html__('No most stocked attributes found.', 'attribute-stock-for-woocommerce');
				break;
		}

		echo apply_filters('mewz_wcas_stock_no_items_text', $text, $this);
	}
}
