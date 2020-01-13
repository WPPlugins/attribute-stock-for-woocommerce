<?php
namespace Mewz\Framework\Services;

class Assets
{
	/** @var string */
	protected $base_url;

	/** @var string */
	protected $type_dirs = [
		'css' => 'dist',
		'js' => 'dist',
	];

	/**
	 * @param string $base_url Assets directory base URL
	 * @param array $type_dirs Relative directory paths for asset types
	 */
	public function __construct($base_url, array $type_dirs = null)
	{
		$this->base_url = rtrim($base_url, '/') . '/';

		if ($type_dirs) {
			$this->type_dirs = $type_dirs + $this->type_dirs;
		}
	}

	public function url($type = null, $asset_path = null)
	{
		$url = $this->base_url;

		if ($type !== null) {
			$url .= (isset($this->type_dirs[$type]) ? $this->type_dirs[$type] : $type) . '/';
		}

		if ($asset_path !== null) {
			$url .= $asset_path;
		}

		return $url;
	}

	public function css($path = null)
	{
		return $this->url('css', $path);
	}

	public function js($path = null)
	{
		return $this->url('js', $path);
	}

	public function img($path = null)
	{
		return $this->url('img', $path);
	}
}
