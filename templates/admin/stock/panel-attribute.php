<?php
defined('ABSPATH') or die;

/** @var Mewz\Framework\Services\View $this */
?>

<div id="mewz_wcas_attribute_matcher">
	<!-- Placeholder for AttributeMatcher Vue component -->
</div>

<?php if (!$this->plugin->is_pro()): ?>
	<div class="upgrade-hint">
		<span class="text"><?= esc_html__('Want to add multiple attributes or set quantity multipliers?', 'attribute-stock-for-woocommerce') ?></span>
		<span class="cta"><a href="<?= esc_url($this->plugin->freemius->get_upgrade_url()) ?>" class="button buy-button"><?= esc_html__('Unlock Pro', 'attribute-stock-for-woocommerce') ?></a></span>
	</div>
<?php endif; ?>
