<?php
defined('ABSPATH') or die;

$import_nonce = urlencode(wp_create_nonce('mewz_wcas_import'));
$export_nonce = urlencode(wp_create_nonce('mewz_wcas_export'));
?>

<button type="button" class="page-title-action mewz-wcas-import-button" id="mewz-wcas-import-button" data-action="<?= esc_url(admin_url('admin.php?action=mewz_wcas_import&_wpnonce=' . $import_nonce)) ?>"><?= esc_html__('Import', 'woocommerce') ?></button><?php

?><a href="<?= esc_url(admin_url('admin.php?action=mewz_wcas_export&_wpnonce=' . $export_nonce)) ?>" class="page-title-action mewz-wcas-export-button"><?= esc_html__('Export', 'woocommerce') ?></a>
