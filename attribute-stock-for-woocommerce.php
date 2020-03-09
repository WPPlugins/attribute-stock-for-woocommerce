<?php
/**
 * Plugin Name: WooCommerce Attribute Stock (Lite)
 * Plugin URI:  https://codecanyon.net/item/woocommerce-attribute-stock/25796765
 * Description: Take control of your products with flexible attribute stock. Easily track shared stock, variable stock, product addons, ingredients, and much more!
 * Version:     1.2.1
 * Author:      Mewz
 * Author URI:  https://mewz.dev/
 * License:     GPLv3
 * Domain Path: /languages
 *
 * WC requires at least: 3.2
 * WC tested up to: 3.9
 */

defined('ABSPATH') or die;

const MEWZ_WCAS_VERSION = '1.2.1';
const MEWZ_WCAS_SLUG = 'woocommerce-attribute-stock';
const MEWZ_WCAS_PREFIX = 'mewz_wcas';
const MEWZ_WCAS_FILE = __FILE__;
const MEWZ_WCAS_DIR = __DIR__;

require_once __DIR__ . '/vendor/autoload.php';
require_once __DIR__ . '/includes/functions.php';

\Mewz\WCAS\Plugin::run();
