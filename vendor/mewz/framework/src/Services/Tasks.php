<?php
namespace Mewz\Framework\Services;

use Mewz\Framework\Plugin;

class Tasks
{
	/** @var Plugin */
	protected $plugin;

	/** @var string */
	protected $action;

	/** @var int */
	protected $start_time;

	public function __construct(Plugin $plugin)
	{
		$this->plugin = $plugin;
		$this->action = $this->plugin->prefix . '_task';
	}

	public function get_action()
	{
	    return $this->action;
	}

	public function hook_name($task)
	{
	    return $this->action . '_' . $task;
	}

	public function dispatch($task, $data = [])
	{
		$url = admin_url(sprintf('admin-ajax.php?action=%s&task=%s&_nonce=%s', urlencode($this->action), urlencode($task), $this->create_nonce($task)));

		$args = [
			'body' => $data,
			'timeout' => 0.01,
			'blocking' => false,
			'sslverify' => apply_filters('https_local_ssl_verify', false),
		];

		add_action('requests-curl.before_send', [$this, 'set_curl_opts']);

		wp_remote_post($url, $args);

		remove_action('requests-curl.before_send', [$this, 'set_curl_opts']);
	}

	public function set_curl_opts($handle)
	{
		// set cURL timeout to 10ms if supported (otherwise it's always limited to 1s)
		if (self::supports_curl_timeout_ms()) {
			curl_setopt($handle, CURLOPT_TIMEOUT_MS, 10);
		}
	}

	public function handle($params, $data)
	{
		if (!defined('MEWZ_DOING_TASK')) {
			define('MEWZ_DOING_TASK', true);
		}

		if (empty($params['task']) || empty($params['_nonce'])) {
			return $this->kill(400);
		}

		$task = $params['task'];

		$result = $this->verify_nonce($task, $params['_nonce']);

		if (!$result) {
			return $this->kill(403);
		}

		$this->start_time = time();

		do_action($this->plugin->prefix . '_before_prepare_task', $task, $data);

		self::prepare_background_execution();

		do_action($this->plugin->prefix . '_before_task', $task, $data);

		do_action($this->hook_name($task), $data, $this->start_time);

		return $this->kill();
	}

	public function near_limits()
	{
		$time_limit = self::get_current_limit('time');

		if ($time_limit > 0 && time() - $this->start_time >= $time_limit - min(10, ceil($time_limit / 2))) {
			return true;
		}

		$memory_limit = self::get_current_limit('memory');

		if ($memory_limit && memory_get_usage(true) >= $memory_limit * .9) {
			return true;
		}

		return false;
	}

	public function create_nonce($task, $tick = null)
	{
		if ($tick === null) {
			$tick = wp_nonce_tick();
		}

		return substr(wp_hash($tick . '|' . $this->hook_name($task), 'nonce'), -12, 10);
	}

	public function verify_nonce($task, $nonce)
	{
		$tick = wp_nonce_tick();

		// nonce generated 0-12 hours ago
		$expected = $this->create_nonce($task, $tick);
		if (hash_equals($expected, $nonce)) return 1;

		// nonce generated 12-24 hours ago
		$expected = $this->create_nonce($task, $tick - 1);
		if (hash_equals($expected, $nonce)) return 2;

		return false;
	}

	public function kill($response_code = 200)
	{
		$ok = $response_code < 400;

		if ($this->plugin->context->ajax) {
			wp_die($ok ? 1 : -1, $response_code);
		}

		if (!$ok) {
			return new \WP_Error('mewz_task_error', '', $response_code);
		}

		return $response_code;
	}

	public static function supports_curl_timeout_ms()
	{
		static $value;

		if ($value === null) {
			if (function_exists('curl_version')) {
				$curl_info = curl_version();
				$async_dns_bit = defined('CURL_VERSION_ASYNCHDNS') ? CURL_VERSION_ASYNCHDNS : 128;

				$value = $curl_info['version_number'] >= 0x071002 && $curl_info['features'] & $async_dns_bit;
			} else {
				$value = false;
			}
		}

		return $value;
	}

	public static function prepare_background_execution($time_limit = 600)
	{
		// attempt to keep running if user aborts the request
		ignore_user_abort(true);

		// attempt to not lock up other requests while processing
		if (function_exists('session_write_close')) {
			session_write_close();
		}

		// attempt to close the client connection and continue in the background
		if (function_exists('fastcgi_finish_request')) {
			fastcgi_finish_request();
		}

		// attempt to allow the request to run longer than usual
		wc_set_time_limit($time_limit);

		// attempt to allow the request to use more memory
		wp_raise_memory_limit();
	}

	public static function get_current_limit($type)
	{
		static $limits = [];

		if (!isset($limits[$type])) {
			if ($type === 'time') {
				$limits[$type] = (int)ini_get('max_execution_time');
			} elseif ($type === 'memory') {
				$limits[$type] = wp_convert_hr_to_bytes(ini_get('memory_limit'));
			}
		}

		return isset($limits[$type]) ? $limits[$type] : false;
	}
}
