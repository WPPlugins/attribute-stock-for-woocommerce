<?php
defined('WPINC') or die;

/** @var bool $attribute_level */
?>

<div class="form-field form-field-mewz-wcas form-field-mewz-wcas-manage-stock">
	<label for="mewz_wcas_manage_stock">
		<input name="mewz_wcas[manage_stock]" id="mewz_wcas_manage_stock" type="checkbox" value="1">
		<?= esc_html__('Manage stock?', 'woocommerce') ?>

		<?php if (!$this->plugin->is_pro): ?>
			<a href="<?= esc_url($this->plugin->freemius->get_upgrade_url()) ?>" class="button mewz-wcas-buy-button"><?= esc_html__('Unlock Pro', 'attribute-stock-for-woocommerce') ?></a>
		<?php endif; ?>
	</label>
	<p class="description">
		<?php if (!empty($attribute_level)): ?>
			<?= esc_html__('Enable stock management at the attribute level.', 'attribute-stock-for-woocommerce') ?>
		<?php else: ?>
			<?= esc_html__('Enable stock management at the attribute term level.', 'attribute-stock-for-woocommerce') ?>
		<?php endif; ?>
	</p>
</div>

<div class="mewz-wcas-attribute-fields">
	<div class="form-field form-field-mewz-wcas form-field-mewz-wcas-quantity">
		<label for="mewz_wcas_quantity">
			<?= esc_html__('Stock quantity', 'woocommerce') ?>
		</label>
		<input name="mewz_wcas[quantity]" id="mewz_wcas_quantity" type="number" value="" step="any" placeholder="0.00">
		<p class="description">
			<?php if (!empty($attribute_level)): ?>
				<?= esc_html__('Current stock quantity of this attribute.', 'attribute-stock-for-woocommerce') ?>
			<?php else: ?>
				<?= esc_html__('Current stock quantity of this attribute term.', 'attribute-stock-for-woocommerce') ?>
			<?php endif; ?>
		</p>
	</div>
</div>
