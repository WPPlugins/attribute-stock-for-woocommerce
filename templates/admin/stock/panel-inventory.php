<?php
defined('ABSPATH') or die;

/** @var Mewz\WCAS\Models\AttributeStock $stock */

woocommerce_wp_text_input([
	'label' => __('SKU', 'woocommerce'),
	'id' => 'mewz_wcas_sku',
	'name' => 'mewz_wcas[sku]',
	'description' => __('Unique identifier for stock keeping. Optional.', 'attribute-stock-for-woocommerce'),
	'desc_tip' => true,
	'value' => $stock->sku(),
]);

woocommerce_wp_text_input([
	'label' => __('Stock quantity', 'woocommerce'),
	'id' => 'mewz_wcas_quantity',
	'name' => 'mewz_wcas[quantity]',
	'type' => 'number',
	'data_type' => 'decimal',
	'placeholder' => '0.00',
	'custom_attributes' => ['step' => 'any'],
	'description' => __('Current stock quantity of this attribute stock item.', 'attribute-stock-for-woocommerce'),
	'desc_tip' => true,
	'value' => $stock->quantity(),
]);

woocommerce_wp_textarea_input([
	'label' => __('Notes', 'attribute-stock-for-woocommerce'),
	'id' => 'mewz_wcas_notes',
	'name' => 'mewz_wcas[notes]',
	'rows' => 3,
	'description' => __('Internal notes about this attribute stock item.', 'attribute-stock-for-woocommerce'),
	'desc_tip' => true,
	'value' => $stock->notes(),
]);
