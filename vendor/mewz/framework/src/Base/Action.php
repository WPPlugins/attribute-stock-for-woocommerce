<?php
namespace Mewz\Framework\Base;

use Mewz\Framework\Plugin;

abstract class Action extends ServiceProxy
{
	protected static $instance = [];

	public static function run(Plugin $plugin)
	{
		$action = self::$instance[static::class] = new static($plugin);

		$action->__run();
		$action->__hooks();
		$action->__scripts();

		return $action;
	}

	public static function instance()
	{
		return isset(self::$instance[static::class]) ? self::$instance[static::class] : null;
	}

	public function __run() {}

	public function __hooks() {}

	public function __scripts() {}
}
