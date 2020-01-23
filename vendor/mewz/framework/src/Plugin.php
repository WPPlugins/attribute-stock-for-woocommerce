<?php
namespace Mewz\Framework;

/**
 * @property string $base_url
 * @property string $basename
 * @property string $dirname
 * @property string $db_version
 *
 * @property Plugin\Installer $installer
 * @property Plugin\Loader $loader
 *
 * @property \Freemius $freemius
 */
class Plugin implements Base\ServiceAccess
{
	public $fw_version = '1.0.2';

	public $version;
	public $slug;
	public $prefix;
	public $base_file;
	public $base_dir;

	/** @var static[] */
	protected static $instance = [];

	/**
	 * Initializes the plugin object and all necessary lifecycle hooks.
	 *
	 * @return static
	 */
	public static function run()
	{
		$plugin = self::$instance[static::class] = new static();

		register_activation_hook($plugin->base_file, [$plugin, '__activate']);
		register_deactivation_hook($plugin->base_file, [$plugin, '__deactivate']);

		if ($plugin->freemius) {
			$plugin->freemius->add_action('after_uninstall', [static::class, '__uninstall']);
		} else {
			register_uninstall_hook($plugin->base_file, [static::class, '__uninstall']);
		}

		add_action('plugins_loaded', [$plugin, '__load']);

		return $plugin;
	}

	/**
	 * @return static
	 */
	public static function instance()
	{
		return self::$instance[static::class];
	}

	public function __activate()
	{
		$this->installer->activate();
	}

	public function __deactivate()
	{
		$this->installer->deactivate();
	}

	public static function __uninstall()
	{
		static::instance()->installer->uninstall();
	}

	public function __load()
	{
		if ($this->db_version && version_compare($this->version, $this->db_version, '>')) {
			$this->installer->update();
		}

		$this->loader->load();
	}

	/**
	 * @return bool
	 */
	public function is_pro()
	{
	    static $status;

	    if ($status === null) {
	    	if ($this->freemius && (!defined('MEWZ_FORCE_FREE') || !MEWZ_FORCE_FREE)) {
			    $status = $this->is_pro_plugin() && $this->freemius->can_use_premium_code();
	    	} else {
			    $status = false;
	    	}
	    }

	    return $status;
	}

	/**
	 * @return bool
	 */
	public function is_pro_plugin()
	{
		static $status;

		if ($status === null) {
			$status = $this->freemius ? $this->freemius->is_premium() : false;
		}

		return $status;
	}

	/**
	 * Lazy-loads a value, object or service from a `get` method below and dynamically stores it as
	 * a property for quick re-access (bypassing {@see __get()} for subsequent retrievals).
	 *
	 * @param string $name
	 *
	 * @return mixed
	 */
	public function __get($name)
	{
		return $this->$name = $this->{'get_' . $name}();
	}

	protected function get_base_url()
	{
		return plugin_dir_url($this->base_file);
	}

	protected function get_basename()
	{
		return plugin_basename($this->base_file);
	}

	protected function get_dirname()
	{
		return dirname($this->basename);
	}

	protected function get_db_version()
	{
		return get_option($this->prefix . '_version');
	}

	protected function get_installer()
	{
		return new Plugin\Installer($this);
	}

	protected function get_loader()
	{
		return new Plugin\Loader($this);
	}

	protected function get_freemius()
	{
		return null; // override with Freemius function call if using Freemius
	}

	protected function get_assets()
	{
		return new Services\Assets($this->base_url . 'assets');
	}

	protected function get_cache()
	{
		return new Services\Cache($this->prefix, defined('MEWZ_CACHE') ? !MEWZ_CACHE : WP_DEBUG);
	}

	protected function get_context()
	{
		return new Services\Context();
	}

	protected function get_scripts()
	{
		return new Services\Scripts($this, str_replace('_', '-', $this->prefix));
	}

	protected function get_view()
	{
		return new Services\View($this);
	}
}
