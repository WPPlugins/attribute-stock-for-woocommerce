<?php
namespace Mewz\WCAS\Actions\Admin\Stock;

use Mewz\Framework\Base\Action;
use Mewz\Framework\Util\Admin;
use Mewz\WCAS\Models\AttributeStock;
use Mewz\WCAS\Util\Attributes;
use Mewz\WCAS\Util\MatchSets;

class StockEdit extends Action
{
	public function __run()
	{
		$this->spoof_backlink_referer();
	}

	public function __hooks()
	{
		add_action('admin_enqueue_scripts', [$this, 'admin_enqueue_scripts']);
		add_filter('woocommerce_screen_ids', [$this, 'woocommerce_screen_ids']);
		add_action('add_meta_boxes', [$this, 'add_meta_boxes']);

		add_filter('post_updated_messages', [$this, 'post_updated_messages']);
		add_filter('removable_query_args', [$this, 'removable_query_args']);
		add_action('admin_notices', [$this, 'admin_notices']);

		add_filter('admin_body_class', [$this, 'admin_body_class'], 100);
	}

	public function __scripts()
	{
		$this->scripts->enqueue_bundle('@admin/stock-edit');
		$this->scripts->enqueue_js('wc-admin-meta-boxes');
	}

	public function admin_enqueue_scripts()
	{
		wp_dequeue_script('autosave');
	}

	public function woocommerce_screen_ids($screen_ids)
	{
		$screen_ids[] = 'mewz_attribute_stock';

	    return $screen_ids;
	}

	public function add_meta_boxes()
	{
		add_meta_box('mewz-wcas-stock-status', __('Status', 'attribute-stock-for-woocommerce'), [$this, 'display_status_meta_box'], 'mewz_attribute_stock', 'side', 'high');
		add_meta_box('woocommerce-product-data', __('Stock details', 'attribute-stock-for-woocommerce'), [$this, 'display_details_meta_box'], 'mewz_attribute_stock', 'normal', 'high');

		remove_meta_box('submitdiv', 'mewz_attribute_stock', 'side');
		remove_meta_box('slugdiv', 'mewz_attribute_stock', 'normal');
	}

	public function display_status_meta_box($post)
	{
		$stock = AttributeStock::instance($post, 'edit');

		$this->view->render('admin/stock/metabox-status', ['stock' => $stock]);
	}

	public function display_details_meta_box($post)
	{
		$stock = AttributeStock::instance($post, 'edit');

		$tabs = [
			'inventory' => __('Inventory', 'attribute-stock-for-woocommerce'),
			'attribute' => __('Attributes', 'attribute-stock-for-woocommerce'),
			'settings' => __('Settings', 'attribute-stock-for-woocommerce'),
		];

		foreach ($tabs as $key => $tab) {
		    add_action('mewz_wcas_stock_details_panel_' . $key, [$this, 'details_panel_' . $key], 10, 2);
		}

		$tabs = apply_filters('mewz_wcas_stock_details_tabs', $tabs);

		foreach ($tabs as $key => $tab) {
			if (is_string($tab)) {
				$tabs[$key] = ['label' => $tab];
			}
		}

		$this->view->render('admin/stock/metabox-details', [
			'stock' => $stock,
			'tabs' => $tabs,
		]);

		$this->scripts->export_js('@admin/stock-edit', 'mewz_wcas_data', [
			'attributes' => $this->get_attribute_data(),
			'match_sets' => array_values(MatchSets::get_sets($stock->id(), 'edit')),
		]);
	}

	public function get_attribute_data()
	{
		$attributes = Attributes::get_attributes();

		foreach ($attributes as &$attr) {
			$attr['taxonomy'] = 'pa_' . $attr['name'];

			$terms = get_terms([
				'taxonomy' => $attr['taxonomy'],
				'fields' => 'id=>name',
				'hide_empty' => false,
				'update_term_meta_cache' => false,
			]);

			foreach ($terms as $term_id => $term_label) {
				$attr['terms'][] = [$term_id, $term_label];
			}

			unset($attr['id'], $attr['name']);
		}

		return $attributes;
	}

	public function details_panel_inventory(AttributeStock $stock, $tab)
	{
		$this->view->render('admin/stock/panel-inventory', ['stock' => $stock]);
	}

	public function details_panel_attribute(AttributeStock $stock, $tab)
	{
		$this->view->render('admin/stock/panel-attribute', ['stock' => $stock]);
	}

	public function details_panel_settings(AttributeStock $stock, $tab)
	{
		$product_types = wc_get_product_types();

		unset($product_types['grouped'], $product_types['external']);

		// remove "product" from product type label (at least for English)
		foreach ($product_types as &$product_type) {
			$product_type = trim(str_replace(' product', '', $product_type));
		}

		$this->view->render('admin/stock/panel-settings', compact('stock', 'product_types'));
	}

	public function post_updated_messages($messages)
	{
		global $post;

		$stock = AttributeStock::instance($post);

		$messages['mewz_attribute_stock'] = [
			0 => '', // Unused. Messages start at index 1.
			1 => __('Attribute stock updated.', 'attribute-stock-for-woocommerce'),
			2 => __('Attribute stock field updated.', 'attribute-stock-for-woocommerce'),
			3 => __('Attribute stock field deleted.', 'attribute-stock-for-woocommerce'),
			4 => __('Attribute stock updated.', 'attribute-stock-for-woocommerce'),
			5 => __('Revision restored.', 'attribute-stock-for-woocommerce'),
			6 => __('Attribute stock updated.', 'attribute-stock-for-woocommerce'),
			7 => __('Attribute stock saved.', 'attribute-stock-for-woocommerce'),
			8 => __('Attribute stock submitted.', 'attribute-stock-for-woocommerce'),
			9 => sprintf(
				/* translators: %s: date */
				__( 'Attribute stock scheduled for: %s.', 'attribute-stock-for-woocommerce' ),
				'<strong>' . $stock->created(false, 'admin-full') . '</strong>'
			),
			10 => __('Attribute stock updated.', 'attribute-stock-for-woocommerce'),
		];

		if ($back_link = $this->get_back_link()) {
			$messages['mewz_attribute_stock'][4] .= '</p><p>' . $back_link;
		}

		return $messages;
	}

	public function get_back_link()
	{
		$referer = wp_get_referer();

		if ($referer) {
			if (strpos($referer, '/edit.php') !== false && strpos($referer, 'post_type=mewz_attribute_stock') !== false) {
				$text = __('Back to attribute stock', 'attribute-stock-for-woocommerce');
			}
			elseif (strpos($referer, '/term.php?taxonomy=') !== false) {
				if (preg_match('/tag_ID=(\d+)/', $referer, $matches) && isset($matches[1]) && $term = get_term($matches[1])) {
					$text = sprintf(__('Back to "%s" attribute term', 'attribute-stock-for-woocommerce'), $term->name);
				} else {
					$text = __('Back to attribute term', 'attribute-stock-for-woocommerce');
				}
			}
			elseif (strpos($referer, '/edit-tags.php?taxonomy=') !== false) {
				if (preg_match('/taxonomy=(\w+)/', $referer, $matches) && isset($matches[1]) && $attribute = Attributes::get_attribute($matches[1])) {
					$text = sprintf(__('Back to "%s" attribute terms', 'attribute-stock-for-woocommerce'), $attribute['label']);
				} else {
					$text = __('Back to attribute terms', 'attribute-stock-for-woocommerce');
				}
			}
			elseif (strpos($referer, '/edit.php?post_type=product&page=product_attributes&edit=') !== false) {
				if (preg_match('/edit=(\d+)/', $referer, $matches) && isset($matches[1]) && $attribute = Attributes::get_attribute($matches[1])) {
					$text = sprintf(__('Back to "%s" attribute', 'attribute-stock-for-woocommerce'), $attribute['label']);
				} else {
					$text = __('Back to attribute', 'attribute-stock-for-woocommerce');
				}
			}
			elseif (strpos($referer, '/edit.php?post_type=product&page=product_attributes') !== false) {
				$text = __('Back to attributes', 'attribute-stock-for-woocommerce');
			}
			elseif (strpos($referer, '/admin.php?page=wc-reports&tab=mewz_attribute_stock') !== false) {
				$text = __('Back to stock report', 'attribute-stock-for-woocommerce');
			}
		}

		if (!isset($text)) {
			$text = __('Back to attribute stock', 'attribute-stock-for-woocommerce');
			$referer = admin_url('edit.php?post_type=mewz_attribute_stock');
		}

		return '<a href="' . esc_url($referer) . '">← ' . esc_html($text) . '</a>';
	}

	public function spoof_backlink_referer()
	{
		if (!empty($_GET['back'])) {
			$_REQUEST['_wp_http_referer'] = $_GET['back'];
		}
	}

	public function removable_query_args($query_args)
	{
		$query_args[] = 'back';
		$query_args[] = 'success';

	    return $query_args;
	}

	public function admin_notices()
	{
		if (!empty($_GET['success'])) {
			Admin::display_notice('success', stripslashes($_GET['success']));
		}
	}

	public function admin_body_class($class)
	{
		global $wp_version;

		if (version_compare($wp_version, '5.3', '>=') && strpos($class, 'branch-5-3') === false) {
			$class .= ' branch-5-3';
		}

	    return $class;
	}
}
