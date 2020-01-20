<?php
namespace Mewz\WCAS\Actions\Admin\Stock;

use Mewz\Framework\Base\Action;
use Mewz\Framework\Util\Admin;
use Mewz\WCAS\Models\AttributeStock;

class StockList extends Action
{
	public function __hooks()
	{
		add_filter('manage_mewz_attribute_stock_posts_columns', [$this, 'columns']);
		add_filter('manage_edit-mewz_attribute_stock_sortable_columns', [$this, 'sortable_columns']);
		add_action('manage_mewz_attribute_stock_posts_custom_column', [$this, 'column_output'], 10, 2);
		add_filter('display_post_states', [$this, 'display_post_states'], 10, 2);
		add_filter('view_mode_post_types', [$this, 'view_mode_post_types']);
		add_action('admin_notices', [$this, 'admin_notices']);
	}

	public function __scripts()
	{
		$this->scripts->enqueue_bundle('@admin/stock-list');
	}

	public function columns($columns)
	{
		unset($columns['date']);

		$columns['actions'] = __('Actions', 'attribute-stock-for-woocommerce');
		$columns['sku'] = __('SKU', 'attribute-stock-for-woocommerce');
		$columns['quantity'] = __('Stock', 'attribute-stock-for-woocommerce');
		$columns['notes'] = __('Notes', 'attribute-stock-for-woocommerce');
		$columns['created'] = __('Created', 'attribute-stock-for-woocommerce');

		return $columns;
	}

	public function sortable_columns($columns)
	{
		if ($all_columns = $this->columns($columns)) {
			$columns = [];

			foreach ($all_columns as $key => $label) {
				$columns[$key] = $key;
			}
		}

		unset($columns['actions']);

		return $columns;
	}

	public function column_output($column, $post_id)
	{
		global $post;

		if ($post->post_type !== 'mewz_attribute_stock') {
			return;
		}

		$stock = AttributeStock::instance($post);

		switch ($column) {
			case 'actions':
				do_action('mewz_wcas_stock_row_actions_output', $stock);
				break;

			case 'sku':
				echo esc_html($stock->sku());
				break;

			case 'quantity':
				$this->render_row_quantity($stock);
				break;

			case 'notes':
				echo esc_html($stock->notes());
				break;

			case 'created':
				echo '<abbr title="' . $stock->created(false, 'admin-full') . '">' . esc_html($stock->created(false, 'admin-date')) . '</abbr>';
				break;
		}
	}

	public function render_row_quantity(AttributeStock $stock)
	{
		$quantity = $stock->quantity();
		$low_stock = $quantity <= $stock->low_stock() ? ' low-stock' : '';

		echo '<span class="stock-quantity' . $low_stock . '">';

		$parts = explode('.', $quantity, 2);

		echo '<span class="quantity-int">' . number_format($parts[0]) . '</span>';

		if (isset($parts[1])) {
			echo '<span class="quantity-dec">.' . $parts[1] . '</span>';
		}

		echo '</span>';
	}

	public function display_post_states($post_states, $post)
	{
		if ($post->post_type === 'mewz_attribute_stock' && isset($post_states['draft'])) {
			$post_states['draft'] = __('Disabled', 'attribute-stock-for-woocommerce');
		}

		return $post_states;
	}

	public function view_mode_post_types($post_types)
	{
		unset($post_types['mewz_attribute_stock']);

		return $post_types;
	}

	public function admin_notices()
	{
	    if ($this->plugin->is_pro_plugin() && !$this->plugin->is_pro()) {
	    	$license = $this->plugin->freemius->_get_license();

	    	if (!is_object($license)) {
			    $message = sprintf(esc_html__('You do not have a valid Attribute Stock for WooCommerce PRO license. Please %sobtain a license%s to enable premium features.', 'attribute-stock-for-woocommerce'), '<a href="' . esc_url($this->plugin->freemius->get_upgrade_url()) . '">', '</a>');
	    	}
	    	elseif ($license->is_expired()) {
			    $message = sprintf(esc_html__('Your Attribute Stock for WooCommerce PRO license has expired. Please %srenew your license%s to restore premium features.', 'attribute-stock-for-woocommerce'), '<a href="' . esc_url($this->plugin->freemius->get_upgrade_url()) . '">', '</a>');
		    }

		    if (isset($message)) {
			    Admin::display_notice('error', $message, false, false);
		    }
	    }
	}
}
