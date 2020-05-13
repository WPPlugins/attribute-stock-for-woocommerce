<?php
/**
 * Plugin Name: WooCommerce Attribute Stock (Lite)
 * Plugin URI:  https://codecanyon.net/item/woocommerce-attribute-stock/25796765
 * Description: Share stock between multiple products or variations. Easily track shared stock, variable stock, product addons, ingredients, and more!
 * Version:     1.3.2
 * Author:      Mewz
 * Author URI:  https://mewz.dev/
 * License:     GPLv3
 * Domain Path: /languages
 *
 * WC requires at least: 3.2
 * WC tested up to: 4.1
 */

defined('ABSPATH') or die;

const MEWZ_WCAS_VERSION = '1.3.2';
const MEWZ_WCAS_SLUG = 'woocommerce-attribute-stock';
const MEWZ_WCAS_PREFIX = 'mewz_wcas';
const MEWZ_WCAS_FILE = __FILE__;
const MEWZ_WCAS_DIR = __DIR__;
const MEWZ_WCAS_LITE = true;

require_once __DIR__ . '/vendor/autoload.php';
require_once __DIR__ . '/includes/functions.php';

\Mewz\WCAS\Plugin::run();
