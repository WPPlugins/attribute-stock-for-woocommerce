<?php
defined('ABSPATH') || die;

/**
 * @var string $import_url
 * @var string $export_url
 * @var string $settings_url
 * @var string $v3_upgrade_url
 * @var bool   $v3_dismissed
 * @var string $v3_icon_svg
 * @var string $duplicate_url
 */

if (!empty($import_url)) {
	?><button type="button" class="page-title-action mewz-wcas-import-button" id="mewz-wcas-import-button" data-action="<?= esc_url($import_url) ?>"><?= esc_html__('Import', 'default') ?></button><?php
}

if (!empty($export_url)) {
	?><a href="<?= esc_url($export_url) ?>" class="page-title-action mewz-wcas-export-button"><?= esc_html__('Export', 'default') ?></a><?php
}

if (!empty($settings_url)) {
	?><a href="<?= esc_url($settings_url) ?>" class="page-title-action mewz-wcas-settings-button"><?= esc_html__('Settings', 'default') ?></a><?php
}

if (!empty($v3_upgrade_url)) {
	?><a href="<?= esc_url($v3_upgrade_url) ?>" target="_blank" rel="noopener" class="page-title-action mewz-wcas-v3-button<?= empty($v3_dismissed) ? ' is-hidden' : '' ?>" id="mewz-wcas-v3-button" aria-controls="mewz-wcas-v3-banner" aria-expanded="<?= empty($v3_dismissed) ? 'true' : 'false' ?>"><?= $v3_icon_svg ?? '' ?><?= esc_html__('Upgrade to v3', 'woocommerce-attribute-stock') ?></a><?php
}

if (!empty($duplicate_url)) {
	?><a href="<?= esc_url($duplicate_url) ?>" class="page-title-action mewz-wcas-duplicate-button"><?= esc_html__('Duplicate', 'woocommerce') ?></a><?php
}
