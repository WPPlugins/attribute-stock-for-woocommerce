<?php
defined('ABSPATH') or die;

/**
 * @var Mewz\Framework\Services\View $this
 * @var Mewz\WCAS\Models\AttributeStock $stock
 * @var array $tabs
 */
?>

<div id="woocommerce-product-data" class="mewz-wcas-status-metabox panel-wrap woocommerce">
	<div class="wc-tabs-back"></div>

	<ul class="wc-tabs product_data_tabs stock-details-tabs">
		<?php foreach ($tabs as $key => $tab) : ?>
			<li class="<?= $key ?>_options <?= $key ?>_tab<?php if (isset($tab['class'])) echo ' ' . $tab['class']; ?>">
				<a href="#<?= $key ?>_panel"><span><?= esc_html($tab['label']) ?></span></a>
			</li>
		<?php endforeach; ?>
	</ul>

	<?php foreach ($tabs as $key => $tab) : ?>
		<div id="<?= $key ?>_panel" class="panel panel-<?= $key ?> woocommerce_options_panel<?php if (isset($tab['panel_class'])) echo ' ' . $tab['panel_class']; ?>">
			<?php do_action('mewz_wcas_stock_details_panel_' . $key, $stock, $tab); ?>
		</div>
	<?php endforeach; ?>
</div>
