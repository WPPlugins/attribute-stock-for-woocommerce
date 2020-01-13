<?php
namespace Mewz\Framework\Base;

abstract class Model
{
	/** @var string The unique post model type (without 'mewz' prefix), used for hook tags, cache keys, etc. */
	const MODEL_TYPE = null;

	/** @var int */
	protected $id;

	/** @var string Context for getting prop data ('view', 'edit' or 'new') */
	protected $context;

	/** @var string Stores the previous context when setting context via set_context() */
	protected $prev_context;

	/** @var array Mutable object data, optionally loaded from storage */
	protected $data = [];

	/** @var array Stores original values when data props are set */
	protected $prev_data = [];

	/** @var array Computed changes to data */
	protected $changes;

	/** @var array Valid data properties that can be set (populated automatically) */
	protected $valid_props = [];

	/** @var bool Whether object data has been loaded */
	protected $loaded = false;

	/** @var \WP_Error Stores a WP error instance, e.g. if insert operation fails */
	protected $error;

	/** @var static[][] Model instances */
	protected static $instance = [];

	/** @var array Alias object property mappings */
	protected static $alias_props = [];

	/**
	 * @param int|mixed $id Unique ID of object to load
	 * @param string $context Context for loading and accessing the object ('view' = filtered values, 'edit' = raw values, 'new' = raw values + no load)
	 */
	public function __construct($id = null, $context = 'view')
	{
		$this->context = $context;
		$this->set_valid_props();

		if (!$id) return;

		if ($context === 'new') {
			$this->id = (int)$id;
		} else {
			$this->load_data($id);
		}
	}

	public function __call($name, $args)
	{
		if (strpos($name, 'set_') === 0) {
			$this->set(substr($name, 4), ...$args);
		}

		throw new \BadMethodCallException("Method '" . static::class . "::$name()' does not exist.");
	}

	/**
	 * Gets a previous instance or creates a new instance if one doesn't exist.
	 *
	 * @param int $id Unique ID of object to load
	 * @param string $context Context for accessing the object
	 *                        ('view' = filtered values, 'edit' = raw values, 'new' should not be used here)
	 *
	 * @return static
	 */
	public static function instance($id, $context = 'view')
	{
		if (!$id) {
			return new static(null, $context);
		} elseif (!isset(self::$instance[static::MODEL_TYPE][$id])) {
			return self::$instance[static::MODEL_TYPE][$id] = new static($id, $context);
		}

		$instance = self::$instance[static::MODEL_TYPE][$id];
		$instance->context = $context;

		return $instance;
	}

	public static function hook_name($suffix)
	{
		return 'mewz_' . static::MODEL_TYPE . '_' . $suffix;
	}

	public static function get_alias_prop($prop, $default = null)
	{
		return isset(static::$alias_props[$prop]) ? static::$alias_props[$prop] : $default;
	}

	protected function set_valid_props()
	{
		foreach ($this->data as $prop => $value) {
			$this->valid_props[$prop] = $prop;
		}

		if (static::$alias_props) {
			foreach (static::$alias_props as $alias => $prop) {
				$this->valid_props[$alias] = $alias;
			}
		}
	}

	/**
	 * @param int $id The ID or unique reference of the object to load
	 *
	 * @return int|null The object ID on success, null on failure
	 */
	protected function load_data($id)
	{
		$this->id = (int)$id;

		if ($this->context === null) {
			$this->context = 'view';
		}

		$this->loaded = true;

		return $this->id;
	}

	public function id()
	{
		return $this->id;
	}

	public function exists()
	{
		return $this->id > 0;
	}

	public function context()
	{
		return $this->context;
	}

	public function set_context($value)
	{
		if ($value !== $this->context) {
			$this->prev_context = $this->context;
		}

		return $this->context = $value;
	}

	public function reset_context()
	{
		if ($this->prev_context !== null) {
			$this->context = $this->prev_context;
		}

		return $this->context;
	}

	public function is_loaded()
	{
	    return $this->loaded;
	}

	public function get_data($raw = false)
	{
		if ($raw) {
			return $this->data;
		}

		$data = [];

		foreach ($this->valid_props as $prop) {
			$data[$prop] = $this->$prop($prop);
		}

		return $data;
	}

	public function get_changes()
	{
		if ($this->changes === null) {
			$this->changes = [];

			foreach ($this->prev_data as $prop => $value) {
				if (is_numeric($value) ? $this->data[$prop] != $value : $this->data[$prop] !== $value) {
					$this->changes[$prop] = $this->data[$prop];
				}
			}
		}

		return $this->changes;
	}

	public function flush_changes($prop = null)
	{
		if ($prop === null) {
			$this->prev_data = [];
		} else {
			unset($this->prev_data[$prop]);
		}

		$this->changes = null;
	}

	public function undo_changes($prop = null)
	{
		if ($prop === null) {
			$this->data = array_merge($this->data, $this->prev_data);
		} elseif (array_key_exists($prop, $this->prev_data)) {
			$this->data[$prop] = $this->prev_data[$prop];
		} else {
			return;
		}

		$this->flush_changes($prop);
	}

	public function get($prop, $context = null)
	{
		if (isset(static::$alias_props[$prop])) {
			$prop = static::$alias_props[$prop];
		}

		if ($context === null) {
			$context = $this->context;
		}

		$value = isset($this->data[$prop]) ? $this->data[$prop] : null;

		if ($context === 'view') {
			$value = apply_filters(static::hook_name('get_' . $prop), $value, $this);
		}

		return $value;
	}

	public function set($prop, $value)
	{
		if (!isset($this->valid_props[$prop])) {
			return false;
		}

		if (isset(static::$alias_props[$prop])) {
			$prop = static::$alias_props[$prop];
		}

		$current = isset($this->data[$prop]) ? $this->data[$prop] : null;

		if ($value !== $current) {
			$this->prev_data[$prop] = $current;
			$this->data[$prop] = $value;
		}

		return true;
	}

	/**
	 * @param array $data Array of key/value pairs
	 */
	public function bind(array $data)
	{
		foreach ($data as $prop => $value) {
			$method = 'set_' . $prop;

			if (isset($this->valid_props[$prop]) || method_exists($this, $method)) {
				$this->$method($value);
			}
		}
	}

	public function reload()
	{
		if ($this->id) {
			$this->load_data($this->id);
		}
	}

	/**
	 * @return \WP_Error
	 */
	public function get_error()
	{
	    return $this->error;
	}

	/**
	 * @return string
	 */
	public function get_error_message()
	{
		return $this->error ? $this->error->get_error_message() : null;
	}

	/**
	 * Save an error message or object.
	 *
	 * @param \WP_Error|string $error Error message or object to save
	 * @param mixed $return Return this value (defaults to false)
	 *
	 * @return mixed
	 */
	protected function error($error, $return = false)
	{
		if ($error instanceof \WP_Error) {
			$this->error = $error;
		} else {
			$this->error = new \WP_Error('mewz_' . static::MODEL_TYPE, $error, $this);
		}

		return $return;
	}

	/**
	 * Append an error to the last saved error object (or save a new error if it doesn't exist).
	 *
	 * @param \WP_Error|string $error Error message or object to add
	 * @param mixed $return Return this value (defaults to false)
	 *
	 * @return mixed
	 */
	protected function add_error($error, $return = false)
	{
		if ($this->error === null) {
			$this->error($error);
		}
		elseif ($error instanceof \WP_Error) {
			foreach ($error->get_error_codes() as $error_code) {
				$error_messages = $error->get_error_messages($error_code);
				$this->error->add($error_code, array_shift($error_messages), $error->get_error_data($error_code));

				if ($error_messages) {
					foreach ($error_messages as $error_message) {
						$this->error->add($error_code, $error_message);
					}
				}
			}
		}
		else {
			$this->error->add('mewz_' . static::MODEL_TYPE, $error, $this);
		}

		return $return;
	}
}
