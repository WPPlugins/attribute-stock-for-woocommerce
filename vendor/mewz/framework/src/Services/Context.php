<?php
namespace Mewz\Framework\Services;

/**
 * @property bool $admin
 * @property bool $ajax
 * @property bool $rest
 * @property bool $cron
 * @property bool $cli
 * @property bool $front
 *
 * @property string $page
 * @property string $plugin_page
 * @property string $page_hook
 * @property string $post_type
 * @property string $taxonomy
 * @property string $logged_in
 * @property string $screen_id
 */
class Context
{
	public function __get($name)
	{
		$value = $this->$name();

		if ($value !== null) {
			$this->$name = $value;
		}

		return $value;
	}

	public function screen($prop)
	{
		static $screen;

		if ($screen === null) {
			$screen = get_current_screen();
		}

		return $screen ? $screen->$prop : null;
	}

	protected function admin()
	{
		return is_admin();
	}

	protected function ajax()
	{
		return wp_doing_ajax();
	}

	protected function rest()
	{
		return defined('REST_REQUEST') && REST_REQUEST;
	}

	protected function cron()
	{
		return apply_filters('wp_doing_cron', defined('DOING_CRON') && DOING_CRON);
	}

	protected function cli()
	{
		return defined('WP_CLI') && WP_CLI;
	}

	protected function front()
	{
		$is_front = !$this->admin;

		if ($is_front) {
			return $is_front && !$this->rest && !$this->cron && !$this->cli;
		}
		elseif ($this->ajax) {
			$referer = wp_get_raw_referer();
			return strpos($referer, admin_url()) === 0 || strpos($referer, wp_login_url()) === 0;
		}

		return false;
	}

	protected function page()
	{
		global $pagenow;

		return $pagenow;
	}

	protected function plugin_page()
	{
		global $plugin_page;

		return $plugin_page ?: (isset($_REQUEST['page']) ? $_REQUEST['page'] : null);
	}

	protected function page_hook()
	{
		global $hook_suffix;

		return $hook_suffix;
	}

	protected function post_type()
	{
		global $typenow;

		return $typenow ?: (isset($_REQUEST['post_type']) ? $_REQUEST['post_type'] : null);
	}

	protected function taxonomy()
	{
		global $taxnow;

		return $taxnow ?: (isset($_REQUEST['taxonomy']) ? $_REQUEST['taxonomy'] : null);
	}

	protected function logged_in()
	{
		return is_user_logged_in();
	}

	protected function screen_id()
	{
		return $this->screen('id');
	}
}
