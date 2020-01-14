<?php
defined('ABSPATH') or die;

/**
 * @var Mewz\Framework\Services\View $this
 * @var Mewz\WCAS\Models\AttributeStock $stock
 * @var array $product_types
 */

$disabled = $this->plugin->is_pro ? [] : ['disabled' => 'disabled'];

woocommerce_wp_select([
	'label' => __('Product type(s)', 'woocommerce'),
	'id' => 'mewz_wcas_product_types',
	'name' => 'mewz_wcas[product_types][]',
	'class' => 'wc-enhanced-select',
	'custom_attributes' => ['multiple' => 'multiple', 'data-placeholder' => __('All product types', 'attribute-stock-for-woocommerce')] + $disabled,
	'description' => __('Product type(s) to match against. All other product types will be ignored by this attribute stock. Leave blank to match all valid product types.', 'attribute-stock-for-woocommerce'),
	'desc_tip' => true,
	'value' => $stock->product_types(),
	'options' => $product_types,
]);

woocommerce_wp_text_input([
	'label' => __('Low stock threshold', 'woocommerce'),
	'id' => 'mewz_wcas_low_stock',
	'name' => 'mewz_wcas[low_stock]',
	'type' => 'number',
	'data_type' => 'decimal',
	'placeholder' => get_option('woocommerce_notify_low_stock_amount', '0'),
	'custom_attributes' => ['step' => 'any'] + $disabled,
	'description' => __('When stock reaches this amount or less, you will be notified by email (if enabled).', 'attribute-stock-for-woocommerce') ,
	'desc_tip' => true,
	'value' => $stock->low_stock(),
]);

woocommerce_wp_checkbox([
	'label' => __('Limit product stock', 'woocommerce'),
	'id' => 'mewz_wcas_limit_products',
	'name' => 'mewz_wcas[limit_products]',
	'custom_attributes' => $disabled,
	'description' => __('Limits available stock quantity of associated products.', 'attribute-stock-for-woocommerce') . ' <a href="https://attribute-stock-wc.mewz.dev/advanced-usage.html#limit-available-product-stock" target="_blank">' . esc_html__('Learn more', 'attribute-stock-for-woocommerce') . '</a>',
	'cbvalue' => 1,
	'value' => (int)$stock->limit_products(),
]);
?>

<?php if (!$this->plugin->is_pro): ?>
	<div class="upgrade-hint">
		<span class="text"><?= esc_html__('Want to enable and configure advanced stock features?', 'attribute-stock-for-woocommerce') ?></span>
		<span class="cta"><a href="<?= esc_url($this->plugin->freemius->get_upgrade_url()) ?>" class="button buy-button"><?= esc_html__('Unlock Pro', 'attribute-stock-for-woocommerce') ?></a></span>
	</div>
<?php endif; ?>
