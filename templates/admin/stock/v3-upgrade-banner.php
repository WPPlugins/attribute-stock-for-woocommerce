<?php
defined('ABSPATH') || die;

/**
 * @var bool   $dismissed
 * @var bool   $loyalty_open
 * @var string $claim_url
 * @var string $whats_new_url
 * @var string $v3_icon_svg
 */

$features = [
	__('Stock History & Analytics', 'woocommerce-attribute-stock'),
	__('Multisite Shared Stock', 'woocommerce-attribute-stock'),
	__('Direct ERP & POS Sync', 'woocommerce-attribute-stock'),
	__('Pending Stock Holds', 'woocommerce-attribute-stock'),
	__('WooCommerce Blocks', 'woocommerce-attribute-stock'),
];
?>
<div id="mewz-wcas-v3-banner" class="notice mewz-wcas-v3-banner<?= $dismissed ? ' is-collapsed' : '' ?>">
	<div class="mewz-wcas-v3-banner__inner">
		<div class="mewz-wcas-v3-banner__content">
			<div class="mewz-wcas-v3-banner__header">
				<?= $v3_icon_svg ?? '' ?>
				<strong class="mewz-wcas-v3-banner__title"><?= esc_html__('WooCommerce Attribute Stock v3 is here', 'woocommerce-attribute-stock') ?></strong>
				<span class="mewz-wcas-v3-banner__offer">
					<?php if ($loyalty_open) : ?>
						<?= esc_html__('1 Free Year + 50% Off Renewals Forever', 'woocommerce-attribute-stock') ?>
					<?php else : ?>
						<?= esc_html__('1 Free Year for v2 Owners', 'woocommerce-attribute-stock') ?>
					<?php endif; ?>
				</span>
			</div>

			<p class="mewz-wcas-v3-banner__desc">
				<?php if ($loyalty_open) : ?>
					<?= esc_html__('As an existing CodeCanyon v2 owner, you can claim a free year of Attribute Stock v3 Pro and lock in 50% off renewals forever when claimed by January 31, 2027. Your existing stock items, rules, and multipliers migrate automatically with zero data loss.', 'woocommerce-attribute-stock') ?>
				<?php else : ?>
					<?= esc_html__('As an existing CodeCanyon v2 owner, you can claim a free year of Attribute Stock v3 Pro. Your existing stock items, rules, and multipliers migrate automatically with zero data loss.', 'woocommerce-attribute-stock') ?>
				<?php endif; ?>
			</p>

			<ul class="mewz-wcas-v3-banner__features">
				<?php foreach ($features as $feature) : ?>
					<li><span class="dashicons dashicons-yes" aria-hidden="true"></span><?= esc_html($feature) ?></li>
				<?php endforeach; ?>
			</ul>

			<div class="mewz-wcas-v3-banner__actions">
				<a href="<?= esc_url($claim_url) ?>" target="_blank" rel="noopener" class="button mewz-wcas-v3-banner__cta">
					<?= esc_html__('Claim Free Year', 'woocommerce-attribute-stock') ?> <span aria-hidden="true">&rarr;</span>
				</a>
				<a href="<?= esc_url($whats_new_url) ?>" target="_blank" rel="noopener" class="button mewz-wcas-v3-banner__secondary">
					<?= esc_html__("See what's new in v3", 'woocommerce-attribute-stock') ?>
				</a>
				<span class="mewz-wcas-v3-banner__note"><?= esc_html__('Optional — v2 continues to work as usual.', 'woocommerce-attribute-stock') ?></span>
			</div>
		</div>

		<button type="button" class="mewz-wcas-v3-banner__dismiss" id="mewz-wcas-v3-dismiss" aria-label="<?= esc_attr__('Dismiss', 'default') ?>" title="<?= esc_attr__('Dismiss', 'default') ?>">
			<span class="dashicons dashicons-no-alt" aria-hidden="true"></span>
		</button>
	</div>
</div>
