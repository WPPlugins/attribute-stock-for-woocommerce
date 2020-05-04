<?php
defined('ABSPATH') or die;

/**
 * @var Mewz\Framework\Services\View $this
 * @var Mewz\WCAS\Models\AttributeStock $stock
 * @var array $product_types
 */

woocommerce_wp_select([
	'label' => __('Product type(s)', 'woocommerce'),
	'id' => 'mewz_wcas_product_types',
	'name' => 'mewz_wcas[product_types][]',
	'class' => 'wc-enhanced-select',
	'description' => __('Product type(s) to match against. All other product types will be ignored by this attribute stock. Leave blank to match all valid product types.', 'woocommerce-attribute-stock'),
	'desc_tip' => true,
	'value' => $stock->product_types(),
	'options' => $product_types,
	'custom_attributes' => [
		'multiple' => 'multiple',
		'data-placeholder' => __('All product types', 'woocommerce-attribute-stock'),
	],
]);

woocommerce_wp_text_input([
	'label' => __('Low stock threshold', 'woocommerce'),
	'id' => 'mewz_wcas_low_stock',
	'name' => 'mewz_wcas[low_stock]',
	'type' => 'number',
	'data_type' => 'decimal',
	'placeholder' => get_option('woocommerce_notify_low_stock_amount', '0'),
	'description' => __('When stock reaches this amount or less, you will be notified by email (if enabled).', 'woocommerce-attribute-stock') ,
	'desc_tip' => true,
	'value' => $stock->low_stock(),
	'custom_attributes' => [
		'step' => 'any',
	],
]);

woocommerce_wp_checkbox([
	'label' => __('Limit product stock', 'woocommerce'),
	'id' => 'mewz_wcas_limit_products',
	'name' => 'mewz_wcas[limit_products]',
	'description' => __('Limits available stock quantity of associated products.', 'woocommerce-attribute-stock') . ' <a href="' . esc_url($this->plugin->docs_url('advanced-usage.html#limit-available-product-stock')) . '" target="_blank">' . esc_html__('Learn more', 'woocommerce-attribute-stock') . '</a>',
	'cbvalue' => 1,
	'value' => $this->plugin->is_lite() ? 0 : (int)$stock->limit_products(),
	'custom_attributes' => $this->plugin->is_lite() ? ['disabled' => 'disabled'] : [],
]);

?>

<?php if ($this->plugin->is_lite()): ?>
	<div class="upgrade-hint">
		<span class="text"><?= esc_html__('Need to limit frontend product stock and prevent over-purchasing?', 'attribute-stock-for-woocommerce') ?></span>
		<span class="cta"><a href="<?= esc_url($this->plugin->sale_url()) ?>" class="button buy-button" target="_blank"><?= esc_html__('Buy Now', 'attribute-stock-for-woocommerce') ?></a></span>
	</div>
<?php endif; ?>
