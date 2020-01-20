<?php
namespace Mewz\WCAS\Actions\Admin;

use Mewz\Framework\Base\Action;

class PluginLinks extends Action
{
	public function __hooks()
	{
		add_filter('plugin_action_links', [$this, 'plugin_action_links'], 10, 4);
		add_filter('plugin_row_meta', [$this, 'plugin_meta_links'], 10, 4);
	}

	public function plugin_action_links($action_links, $plugin_basename, $plugin_data, $context)
	{
		if ($plugin_basename === $this->plugin->basename) {
			$manage_link = '<a href="' . esc_url(admin_url('edit.php?post_type=mewz_attribute_stock')) . '">' . esc_html__('Manage', 'attribute-stock-for-woocommerce') . '</a>';
			$action_links = ['manage' => $manage_link] + $action_links;
		}

		return $action_links;
	}

	public function plugin_meta_links($meta_links, $plugin_basename, $plugin_data, $status)
	{
		if ($plugin_basename === $this->plugin->basename) {
			$meta_links[] = '<a href="https://attribute-stock-wc.mewz.dev/" target="_blank">' . esc_html__('Documentation', 'attribute-stock-for-woocommerce') . '</a>';

			if (!$this->plugin->is_pro()) {
				$meta_links[] = '<a href="' . esc_url($this->plugin->freemius->get_upgrade_url()) . '">' . esc_html__('Unlock PRO', 'attribute-stock-for-woocommerce') . '</a>';
			}
		}

		return $meta_links;
	}
}
