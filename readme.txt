=== Attribute Stock for WooCommerce ===
Contributors: mewz, freemius
Tags: attribute stock, shared stock, multiple stock, variable stock, woocommerce stock
Requires at least: 4.7
Tested up to: 5.3
Requires PHP: 5.6
Stable tag: 1.0.4
License: GPLv3
License URI: https://www.gnu.org/licenses/gpl-3.0.html

Take control of your products with flexible attribute stock. Easily track shared stock, variable stock, product addons, ingredients, and much more!

== Description ==

Master your product stock with **Attribute Stock for WooCommerce**. Easily track shared stock, linked stock, variable stock, multiple product stock, product addons, parts, ingredients, combos, and much more!

Currently there are very few options that provide this level of functionality and control over your WooCommerce stock. We've made it possible to create, track and configure stock shared between multiple products. *For example:*

Imagine you have an online store that sells **custom printed t-shirts**. You can easily add each t-shirt print as a product on your site. However, since your t-shirts are *shared* between all of your products you would not be able to track the **total number of t-shirts** you have in stock.

This limitation exists because WooCommerce can only track stock at the product level. Hence any type of stock that is used for more than one product cannot be managed within WooCommerce. In simple cases you might be able to make use of [variable products](https://docs.woocommerce.com/document/variable-product/), but they are still limited to only a single product listing on your site.

Use **Attribute Stock for WooCommerce** to set up your stock according to your *inventory*, not just your *products*. You can even track stock not directly included in products, such as packaging, labels or office supplies.

### Plugin Features

#### FREE VERSION:

- **Attribute term stock** - Manage product stock at the attribute term level.

- **Management interface** - Custom admin page for advanced management of attribute stock items. Set SKUs, internal notes, and more.

- **Stock reports** - Adds a new "Attribute Stock" tab under WooCommerce Reports.

- **Low stock emails** - Email notifications for low stock and out of stock attributes when enabled in WooCommerce settings.

- **Fully-extensible codebase** - Almost anything that can't already be configured can be changed with actions or filters.

- **Translation ready** - Fully compatible with WPML and language packs sourced from [translate.wordpress.org](http://translate.wordpress.org/).

#### PRO VERSION:

- Includes all free features, as well as...

- **Attribute-level stock** - Allows each attribute term to reduce stock from a single inventory, optionally by different amounts.

- **Limit product stock** - Limit available product stock to prevent customers from over-purchasing attribute stock.

- **Stock quantity multiplier** - Set how much attribute stock is reduced per purchase. Decimal values are also allowed.

- **Multi-attribute stock** - Create and manage stock items matching any combination of attributes.

- **Advanced settings** - Set product types, low stock threshold, complex attribute associations, and more.

- 👉 [**Unlock PRO Features**](https://checkout.freemius.com/mode/dialog/plugin/5237/plan/8456/)

### More Examples

**Example #1:** Attribute-level stock is very useful for when you need to track variable stock (different amounts per item). Let's say your shop sells **Tea** per grams. You would simply set your total Tea stock on an attribute `Tea` and add attribute terms such as `25g`, `50g`, `100g`, etc. Each term can then be set to deduct the respective amount from the total `Tea` stock. This works the same for lengths, quantities, or combo packs.

**Example #2:** Another case where WooCommerce stock management falls short is if you sold **necklace pendants** with various **chains**. Ideally you would want to add a separate product for each pendant with options for the chain such as `type` and `length`. With attribute stock you can accurately track the chain inventory shared between each of your pendant products and ensure items are not over-purchased.

### Documentation

The official **Attribute Stock for WooCommerce** online documentation can be [viewed here](https://attribute-stock-wc.mewz.dev/).

### Privacy / GDPR

This plugin does not collect any user or visitor data nor set browser cookies. Using this plugin should not impact your site's privacy policy in any way.

### Suggestions / User Feedback

We welcome any suggestions or feedback. Please feel free to reach out to us via the WordPress support forum.

== Installation ==

Download the plugin and upload it to your site via `Plugins` > `Add New` > `Upload Plugin`.

Alternatively, unzip the plugin ZIP file and upload the resulting folder to your site's `/wp-content/plugins/` directory. Don't forget to activate it through the `Plugins` menu in WordPress.

### Installing the PRO version

If you've purchased a PRO license, follow these steps to upgrade your free version of **Attribute Stock for WooCommerce**:

1. Download the PRO version of the plugin from the link you've received via email.
2. Upload the plugin to your WordPress site and activate it. [How to upload and activate?](https://www.youtube.com/watch?v=kfDZDijL-Wg)
3. The free version of the plugin will automatically be deactivated. You can safely uninstall it.

### Deleting data

By default, when you uninstall **Attribute Stock for WooCommerce**, all of the attribute stock data you've added will remain in your database. This safeguards against accidental data loss.

However, if you want all attribute stock data deleted, simply add the below line to your `wp-config.php` file before uninstalling the plugin:

`define('MEWZ_DELETE_DATA', true);`

== Frequently Asked Questions ==

= What can I do with this plugin? =

**Attribute Stock for WooCommerce** allows you to share stock between multiple products by assigning attributes to them. Easily keep track of your stock with stock reports and email notifications. We’ve also created a PRO version with advanced features to help you set up your stock in almost any way you can think of.

= Why should I use this plugin? =

Simply put, nothing of this kind is currently available to WooCommerce users. Our goal is to create an easy solution to control, customize and manage stock your way. No workarounds, just a user-friendly tool to help you stay on top of your stock.

= Are there any limitations to the types of stock I can set up? =

In most cases this plugin will be able to handle any type of stock you throw at it. The free version includes essential functionality to configure your stock, while the PRO version allows for more advanced control.

_**Struggling to get your stock set up to your liking?** Reach out to us via the support forum or PRO email support and we will be more than happy to assist you._

= Can I customize or extend this plugin? =

Yes. **Attribute Stock for WooCommerce** has a fully-extensible codebase.

= Do you have documentation available? =

Yes, you can access the **Attribute Stock for WooCommerce** online documentation [here](https://attribute-stock-wc.mewz.dev/).

= Can I translate this plugin? =

Yes. Translations can be contributed via [translate.wordpress.org](https://translate.wordpress.org/). New language packs will be added to the plugin as they become available.

= Why is this not called WooCommerce Attribute Stock? =

Only plugins offered on the official WooCommerce plugin directory are allowed to start with "WooCommerce". As per WordPress plugin guidelines, all other WooCommerce plugins must instead end with "for WooCommerce". Therefore this plugin is called "Attribute Stock for WooCommerce" and not "WooCommerce Attribute Stock".

= Is this plugin free? =

Yes. We have a free version with essential functionality available on the WordPress plugin directory. For more advanced features you can upgrade to the PRO version. You’ll be able to limit your product stock, create and manage stock items with a combination of attributes, easily configure stock items and much more!

= Will updates and upgrades be provided for the free version? =

Definitely! Regular updates and bug fixes will automatically be provided to all **Attribute Stock for WooCommerce** users.

= I found a bug. How do I report it? =

You can create a new topic in the support forum. In order to best assist you, please add detailed information and a screenshot.

= Do you offer customer support? =

Any feedback or problems can be posted on the WordPress support forum. All PRO version users will have access to priority email support.

== Changelog ==

= 1.0.4 =

* Updated framework.
* Fixed Freemius license checking error.
* Fixed attribute matcher not listing terms in correct order.
* Added a few more filters.
* Enabled HTML stock notification emails for free version.
* Several other tweaks and fixes.

= 1.0.3 =

* Fixed SVN repo build.

= 1.0.2 =
* Fixed some incorrect text domains.
* Enabled the Attribute Stock management page for free version.
* Added SKU field to WooCommerce attribute forms.

= 1.0.1 =
* Fixed Freemius opt-in plugin icon image.

= 1.0.0 =

* Initial release.