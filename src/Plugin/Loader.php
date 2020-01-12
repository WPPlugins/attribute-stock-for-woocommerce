<?php
namespace Mewz\WCAS\Plugin;

use Mewz\Framework\Plugin;
use Mewz\Framework\Util\PostTypes;
use Mewz\WCAS\Actions;

class Loader extends Plugin\Loader
{
	public function init()
	{
		// make sure WooCommerce is active before running
	    if (!defined('WC_PLUGIN_FILE')) return;

	    parent::init();

		$this->load_global_actions();

		// register post types after WooCommerce post types have been registered
		add_action('init', [$this, 'register_post_types'], 7);

		if ($this->context->admin) {
			add_action('admin_init', [$this, 'admin_init'], 0);
			add_action('load-woocommerce_page_wc-reports', [$this, 'load_wc_reports'], 0);
		}
	}

	public function register_post_types()
	{
		PostTypes::add('mewz_attribute_stock', [
			'public' => false,
			'capability_type' => 'product',
			'map_meta_cap' => true,
			'description' => __('WooCommerce attribute stock items.', 'attribute-stock-for-woocommerce'),
			'labels' => [
				'name'          => $name = _x('Attribute Stock', 'post type general name', 'attribute-stock-for-woocommerce'),
				'singular_name' => _x('Attribute Stock', 'post type singular name', 'attribute-stock-for-woocommerce'),
				'add_new'       => _x('Add New', 'mewz_attribute_stock', 'attribute-stock-for-woocommerce'),
				'all_items'     => $name,
			],
		]);
	}

	public function register_scripts()
	{
		if ($this->context->admin) {
			$this->scripts->register_css('@admin/attributes');
			$this->scripts->register_js('@admin/attributes', ['translate' => true]);

			$this->scripts->register_css('@admin/reports');
		}
	}

	public function load_global_actions()
	{
		$this->action(Actions\DeleteMatchSets::class);
		$this->action(Actions\UpdateOrderStock::class);
		$this->action(Actions\StockNotifications::class);
		$this->action(Actions\ClearCaches::class);
	}

	public function admin_init()
	{
		if ($this->context->taxonomy && strpos($this->context->taxonomy, 'pa_') === 0) {
			$this->action(Actions\Admin\AttributeTermEdit::class);
			$this->action(Actions\Admin\AttributeTermSave::class);
			$this->action(Actions\Admin\AttributeTermList::class);
		}

		$this->action(Actions\Admin\PluginSupport::class);
	}

	public function load_wc_reports()
	{
		$this->action(Actions\Admin\ReportStock::class);
	}
}
