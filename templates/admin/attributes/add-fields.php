<?php
defined('WPINC') or die;

/** @var bool $attribute_level */
?>

<div class="form-field form-field-mewz-wcas form-field-mewz-wcas-manage-stock">
	<label for="mewz_wcas_manage_stock">
		<input name="mewz_wcas[manage_stock]" id="mewz_wcas_manage_stock" type="checkbox" value="1">
		<?= esc_html__('Manage stock?', 'woocommerce') ?>
	</label>
	<p class="description">
		<?php if (!empty($attribute_level)): ?>
			<?= esc_html__('Enable stock management at the attribute level.', 'woocommerce-attribute-stock') ?>
		<?php else: ?>
			<?= esc_html__('Enable stock management at the attribute term level.', 'woocommerce-attribute-stock') ?>
		<?php endif; ?>
	</p>
</div>

<div class="mewz-wcas-attribute-fields">
	<div class="form-field form-field-mewz-wcas form-field-mewz-wcas-sku">
		<label for="mewz_wcas_sku">
			<?= esc_html__('SKU', 'woocommerce') ?>
		</label>
		<input name="mewz_wcas[sku]" id="mewz_wcas_sku" type="text" value="">
		<p class="description">
			<?= esc_html__('Unique identifier for stock keeping. Optional.', 'woocommerce-attribute-stock') ?>
		</p>
	</div>

	<div class="form-field form-field-mewz-wcas form-field-mewz-wcas-quantity">
		<label for="mewz_wcas_quantity">
			<?= esc_html__('Stock quantity', 'woocommerce') ?>
		</label>
		<input name="mewz_wcas[quantity]" id="mewz_wcas_quantity" type="number" value="" step="any" placeholder="0.00">
		<p class="description">
			<?php if (!empty($attribute_level)): ?>
				<?= esc_html__('Current stock quantity of this attribute.', 'woocommerce-attribute-stock') ?>
			<?php else: ?>
				<?= esc_html__('Current stock quantity of this attribute term.', 'woocommerce-attribute-stock') ?>
			<?php endif; ?>
		</p>
	</div>
</div>
