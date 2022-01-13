<?php
namespace Mewz\WCAS\Actions\Admin\Settings;

use Mewz\Framework\Base\Action;

class InventorySettings extends Action
{
	public function __hooks()
	{
		add_filter('woocommerce_get_settings_products', [$this, 'woocommerce_get_settings_products'], 10, 2);
	}

	public function woocommerce_get_settings_products($settings, $section)
	{
		if ($section === 'inventory') {
			$settings[] = [
				'title' => __('Attribute Stock', 'woocommerce-attribute-stock'),
				'id' => 'mewz_wcas_options',
				'type' => 'title',
				'desc' => '',
			];

			$settings[] = [
				'title' => __('Limit product stock', 'woocommerce-attribute-stock'),
				'id' => 'mewz_wcas_limit_product_stock',
				'type' => 'select',
				'desc' => __("When set to 'Auto', product stock will only be limited on the frontend, in cron tasks, and during certain actions. Setting 'Everywhere' will limit product stock in admin views, and may improve compatiblity with other plugins.", 'woocommerce-attribute-stock'),
				'desc_tip' => true,
				'class' => 'wc-enhanced-select',
				'options' => [
					'auto' => __('Auto', 'woocommerce-attribute-stock'),
					'yes' => __('Everywhere', 'woocommerce'),
					'no' => __('Disable'),
				],
			];

			$settings[] = [
				'title' => __('Allow backorders?', 'woocommerce'),
				'id' => 'mewz_wcas_allow_backorders',
				'type' => 'select',
				'desc' => __('Allow backorders for products using attribute stock, when product stock management is disabled. Does not affect products with stock management enabled, or products that are not using attribute stock.', 'woocommerce-attribute-stock'),
				'desc_tip' => true,
				'class' => 'wc-enhanced-select',
				'options' => wc_get_product_backorder_options(),
			];

			$settings[] = [
				'title' => __('Out of stock variations', 'woocommerce-attribute-stock'),
				'id' => 'mewz_wcas_outofstock_variations',
				'type' => 'select',
				'desc' => __("Select how variation options will be displayed when out of stock. This only applies when 'Hide out of stock items from the catalog' is disabled, and affects all variation options site-wide regardless of attribute stock.", 'woocommerce-attribute-stock'),
				'desc_tip' => true,
				'class' => 'wc-enhanced-select',
				'options' => [
					'outofstock' => __('Out of stock', 'woocommerce'),
					'greyedout' => __('Greyed out', 'woocommerce-attribute-stock'),
					'hidden' => __('Hidden', 'woocommerce'),
				],
			];

			$settings[] = [
				'title' => __('Unmatched "Any" variations', 'woocommerce'),
				'id' => 'mewz_wcas_unmatched_any_variations',
				'type' => 'select',
				'desc' => __('Select how "Any" variation options that don\'t match attribute stock will be displayed on the frontend. Only affects variations with "Any" selected for some or all attribute terms.', 'woocommerce-attribute-stock'),
				'desc_tip' => true,
				'class' => 'wc-enhanced-select',
				'options' => [
					'no' => __('No change'),
					'outofstock' => __('Out of stock', 'woocommerce'),
					'greyedout' => __('Greyed out', 'woocommerce-attribute-stock'),
					'hidden' => __('Hidden', 'woocommerce'),
				],
			];

			/*$settings[] = [
				'title' => __('Delete data on uninstall', 'woocommerce'),
				'id' => 'mewz_wcas_delete_on_uninstall',
				'type' => 'checkbox',
				'desc' => __('Permanently delete all attribute stock data when uninstalling WooCommerce Attribute Stock', 'woocommerce-attribute-stock'),
				'default' => 'no',
			];*/

			$settings[] = [
				'id' => 'mewz_wcas_options',
				'type' => 'sectionend',
			];
		}

		return $settings;
	}
}
