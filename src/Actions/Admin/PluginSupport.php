<?php
namespace Mewz\WCAS\Actions\Admin;

use Mewz\Framework\Base\Action;

class PluginSupport extends Action
{
	public function __hooks()
	{
		add_filter('plugin_row_meta', [$this, 'plugin_row_meta'], 10, 4);
		add_action('current_screen', [$this, 'add_help_tab'], 100);
	}

	public function plugin_row_meta($plugin_meta, $plugin_basename, $plugin_data, $status)
	{
		if ($plugin_basename === $this->plugin->basename) {
			$plugin_meta[] = '<a href="https://attribute-stock-wc.mewz.dev/" target="_blank">' . esc_html__('Documentation', 'attribute-stock-for-woocommerce') . '</a>';

			if (!$this->plugin->is_pro) {
				$plugin_meta[] = '<a href="' . esc_url($this->plugin->freemius->get_upgrade_url()) . '">' . esc_html__('Unlock PRO', 'attribute-stock-for-woocommerce') . '</a>';
			}
		}

		return $plugin_meta;
	}

	public function add_help_tab()
	{
		if (!in_array($this->context->screen_id, ['edit-mewz_attribute_stock', 'mewz_attribute_stock'])) {
			return;
		}

		$screen = get_current_screen();
		if (!$screen) return;

		$screen->remove_help_tabs();
		$screen->set_help_sidebar('');

		$pro_contact_link = $this->plugin->is_pro ? '<a href="' . $this->plugin->freemius->contact_url() . '" class="button button-primary">' . esc_html__('Priority support', 'attribute-stock-for-woocommerce') . '</a>' : '';

		$screen->add_help_tab([
			'id' => 'mewz_wcas_support',
			'title' => __('Help & Support', 'attribute-stock-for-woocommerce'),
			'content' => '
		        <h2>' . esc_html__('Help & Support', 'attribute-stock-for-woocommerce') . '</h2>
		        <p>' . esc_html__('Need assistance setting up your attribute stock? Found a bug and want to report it? Just feel like chatting? Get in touch!', 'attribute-stock-for-woocommerce') . '</p>
		        <p>
		            ' . $pro_contact_link . '
			        <a href="' . $this->plugin->freemius->get_support_forum_url() . '" class="button" target="_blank">' . esc_html__('Community forum', 'attribute-stock-for-woocommerce') . '</a>
		        </p>
		    ',
		]);

		$screen->add_help_tab([
			'id' => 'mewz_wcas_documentation',
			'title' => __('Documentation', 'attribute-stock-for-woocommerce'),
			'content' => '
		        <h2>' . esc_html__('Documentation', 'attribute-stock-for-woocommerce') . '</h2>
		        <p>' . esc_html__('Want to learn more about Attribute Stock for WooCommerce? Check out the official online documentation.', 'attribute-stock-for-woocommerce') . '</p>
		        <p>
			        <a href="https://attribute-stock-wc.mewz.dev/" class="button button-primary" target="_blank">' . esc_html__('Online documentation', 'attribute-stock-for-woocommerce') . '</a>
		        </p>
		    ',
		]);

		if ($this->plugin->is_pro) {
			$screen->add_help_tab([
				'id' => 'mewz_wcas_license',
				'title' => __('Manage License', 'attribute-stock-for-woocommerce'),
				'content' => '
		        <h2>' . esc_html__('Manage License', 'attribute-stock-for-woocommerce') . '</h2>
		        <p>' . esc_html__('View your PRO license, migrate a license, update payment information or cancel your subscription.', 'attribute-stock-for-woocommerce') . '</p>
		        <p>
			        <a href="https://users.freemius.com/store/2204/" class="button button-primary" target="_blank">' . esc_html__('Member dashboard', 'attribute-stock-for-woocommerce') . '</a>
		        </p>
		    ',
			]);
		}
	}
}
