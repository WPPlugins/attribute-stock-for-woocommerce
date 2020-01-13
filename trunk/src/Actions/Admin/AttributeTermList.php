<?php
namespace Mewz\WCAS\Actions\Admin;

use Mewz\Framework\Base\Action;
use Mewz\WCAS\Models\AttributeStock;
use Mewz\WCAS\Util\Attributes;
use Mewz\WCAS\Util\MatchSets;

class AttributeTermList extends Action
{
	public function __hooks()
	{
		$taxonomy = $this->context->taxonomy;

		add_filter("manage_edit-{$taxonomy}_columns", [$this, 'columns']);
		add_filter("manage_edit-{$taxonomy}_sortable_columns", [$this, 'sortable_columns']);
		add_filter("manage_{$taxonomy}_custom_column", [$this, 'column_output'], 10, 3);
	}

	public function __scripts()
	{
		$this->scripts->add_bundle('@admin/attributes');
	}

	public function columns($columns)
	{
		// insert before `Count` column
		$pos = array_search('posts', array_keys($columns));

		if ($pos !== false) {
			$column = ['mewz_wcas_stock' => __('Stock', 'attribute-stock-for-woocommerce')];
			$columns = array_slice($columns, 0, $pos, true) + $column + array_slice($columns, $pos, null, true);
		} else {
			$columns['mewz_wcas_stock'] = __('Stock', 'attribute-stock-for-woocommerce');
		}

	    return $columns;
	}

	public function sortable_columns($columns)
	{
		$columns['mewz_wcas_stock'] = 'mewz_wcas_stock';

		return $columns;
	}

	public function column_output($output, $column_name, $term_id)
	{
		if ($column_name !== 'mewz_wcas_stock') {
			return $output;
		}

		$attribute_id = Attributes::get_attribute_id($this->context->taxonomy);

		$stock_ids = MatchSets::query_stock($attribute_id, $term_id, 'view', 'id');
		$stock_count = count($stock_ids);

		if ($stock_count === 1) {
			$stock = AttributeStock::instance($stock_ids[0]);

			$edit_url = $stock->edit_url(['_wp_http_referer' => urlencode($_SERVER['REQUEST_URI'])]);
			$title = in_array($attribute_id, $stock->meta('attribute_level', false)) ? __('Edit attribute-level stock', 'attribute-stock-for-woocommerce') : __('Edit stock', 'attribute-stock-for-woocommerce');
			$quantity = MatchSets::get_term_display_quantity($stock, $attribute_id, $term_id);

			if ($this->plugin->is_pro) {
				$output = '<a href="' . esc_url($edit_url) . '" class="mewz-wcas-stock-link" title="' . esc_attr($title) . '">' . $quantity . '</a>';
			} else {
				$output = $quantity;
			}
		}
		elseif ($stock_count > 1) {
			$qty_range = MatchSets::get_quantity_range($stock_ids, $attribute_id, $term_id);
			$url = admin_url('edit.php?post_type=mewz_attribute_stock&attribute=' . $attribute_id . '&term=' . $term_id);

			if ($this->plugin->is_pro) {
				$output = '<a href="' . esc_url($url) . '" class="mewz-wcas-stock-link mewz-wcas-stock-range" title="' . esc_attr__('List stock items', 'attribute-stock-for-woocommerce') . '">' . $qty_range . '</a>';
			} else {
				$output = $qty_range;
			}
		}

		return $output;
	}
}
