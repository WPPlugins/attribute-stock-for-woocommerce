<?php
defined('WPINC') or die;

/**
 * @var array $js_data
 * @var string $inline_script
 */
?>

<script type="text/javascript">
	// WooCommerce Attribute Stock: Expand product variations dynamically
	(function() {
		var variableData = <?= json_encode($js_data) ?>;

		if (!window.mewz_wcas_expand_product_variations) {
			<?= $inline_script ?>
		}

		mewz_wcas_expand_product_variations(variableData);
	})();
</script>
