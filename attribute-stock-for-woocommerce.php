<?php
/**
 * Plugin Name: Attribute Stock for WooCommerce
 * Plugin URI:  https://wordpress.org/plugins/attribute-stock-for-woocommerce/
 * Description: Take control of your products with flexible attribute stock. Easily track shared stock, variable stock, product addons, ingredients, and much more!
 * Version:     1.0.4
 * Author:      Mewz
 * Author URI:  https://mewz.dev/
 * License:     GPLv3
 * Domain Path: /languages
 *
 * WC requires at least: 3.2.0
 * WC tested up to: 3.9.0
 */

defined('ABSPATH') or die;

// deactivates free version when pro version is activated
if (function_exists('mewz_wcas_fs')) {
	mewz_wcas_fs()->set_basename(true, __FILE__);
	return;
}

define('MEWZ_WCAS_VERSION', '1.0.4');
define('MEWZ_WCAS_SLUG', 'attribute-stock-for-woocommerce');
define('MEWZ_WCAS_PREFIX', 'mewz_wcas');
define('MEWZ_WCAS_FILE', __FILE__);
define('MEWZ_WCAS_DIR', __DIR__);

require_once __DIR__ . '/vendor/autoload.php';
require_once __DIR__ . '/includes/functions.php';
require_once __DIR__ . '/includes/freemius.php';

\Mewz\WCAS\Plugin::run();
