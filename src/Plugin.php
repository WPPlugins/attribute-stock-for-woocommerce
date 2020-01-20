<?php
namespace Mewz\WCAS;

/**
 * @property Plugin\Installer $installer
 * @property Plugin\Loader|Plugin\LoaderPro $loader
 */
class Plugin extends \Mewz\Framework\Plugin
{
	public $version = MEWZ_WCAS_VERSION;
	public $slug = MEWZ_WCAS_SLUG;
	public $prefix = MEWZ_WCAS_PREFIX;
	public $base_file = MEWZ_WCAS_FILE;
	public $base_dir = MEWZ_WCAS_DIR;

	protected function get_installer()
	{
		return new Plugin\Installer($this);
	}

	protected function get_loader()
	{
		if ($this->is_pro()) {
			return new Plugin\LoaderPro($this);
		} else {
			return new Plugin\Loader($this);
		}
	}

	protected function get_freemius()
	{
		return mewz_wcas_fs();
	}
}
