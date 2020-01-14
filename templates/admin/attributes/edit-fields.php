<?php
defined('WPINC') or die;

/**
 * @var Mewz\Framework\Services\View $this
 * @var Mewz\WCAS\Models\AttributeStock $stock
 * @var bool $attribute_level
 * @var WP_Term $term
 */
?>

<tr class="form-field form-field-mewz-wcas form-field-mewz-wcas-manage-stock">
	<th scope="row">
		<label for="mewz_wcas_manage_stock">
			<?= esc_html__('Manage stock?', 'woocommerce') ?>
		</label>
	</th>
	<td>
		<div class="input-wrap">
			<input type="checkbox" name="mewz_wcas[manage_stock]" id="mewz_wcas_manage_stock" value="1" <?php checked($stock->enabled()) ?>>
			<input type="hidden" name="mewz_wcas[stock_id]" id="mewz_wcas_stock_id" value="<?= $stock->id() ?>">

			<?php if ($stock->exists()): ?>
				<a href="<?= esc_url($stock->edit_url()) ?>" class="button mewz-wcas-edit-button"><?= esc_html__('Configure', 'attribute-stock-for-woocommerce') ?></span></a>
			<?php endif; ?>
		</div>

		<p class="description">
			<?php if (!empty($attribute_level)): ?>
				<?= esc_html__('Enable stock management at the attribute level.', 'attribute-stock-for-woocommerce') ?>
			<?php else: ?>
				<?= esc_html__('Enable stock management at the attribute term level.', 'attribute-stock-for-woocommerce') ?>
			<?php endif; ?>
		</p>
	</td>
</tr>

<tbody class="mewz-wcas-attribute-fields<?php if ($stock->enabled()) echo ' show' ?>">
<tr class="form-field form-field-mewz-wcas form-field-mewz-wcas-sku">
	<th scope="row">
		<label for="mewz_wcas_sku">
			<?= esc_html__('SKU', 'woocommerce') ?>
		</label>
	</th>
	<td>
		<input name="mewz_wcas[sku]" id="mewz_wcas_sku" type="text" value="<?= $stock->sku() ?>">
		<p class="description">
			<?= esc_html__('Unique identifier for stock keeping. Optional.', 'attribute-stock-for-woocommerce') ?>
		</p>
	</td>
</tr>

	<tr class="form-field form-field-mewz-wcas form-field-mewz-wcas-quantity">
		<th scope="row">
			<label for="mewz_wcas_quantity">
				<?= esc_html__('Stock quantity', 'woocommerce') ?>
			</label>
		</th>
		<td>
			<input name="mewz_wcas[quantity]" id="mewz_wcas_quantity" type="number" value="<?= $stock->quantity() ?>" step="any" placeholder="0.00">
			<p class="description">
				<?php if (!empty($attribute_level)): ?>
					<?= esc_html__('Current stock quantity of this attribute.', 'attribute-stock-for-woocommerce') ?>
				<?php else: ?>
					<?= esc_html__('Current stock quantity of this attribute term.', 'attribute-stock-for-woocommerce') ?>
				<?php endif; ?>
			</p>
		</td>
	</tr>
</tbody>
