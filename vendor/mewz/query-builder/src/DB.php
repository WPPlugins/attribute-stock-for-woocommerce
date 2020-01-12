<?php
namespace Mewz\QueryBuilder;

class DB
{
	/* Query types */
	const SELECT = 'SELECT';
	const INSERT = 'INSERT';
	const REPLACE = 'REPLACE';
	const UPDATE = 'UPDATE';
	const DELETE = 'DELETE';

	/** @var string Modifier for `bind` method to skip preparing values */
	const RAW = 'RAW';

	/** @var string Modifier for `where` method to create a NOT condition */
	const NOT = 'NOT';

	/** @var \wpdb */
	public static $wpdb;

	/** @var \mysqli */
	protected static $mysqli;

	/** @var array NOT variants of special operators */
	protected static $not_operators = [
		'IN' => 'NOT IN',
		'IS' => 'IS NOT',
		'LIKE' => 'NOT LIKE',
		'BETWEEN' => 'NOT BETWEEN',
		'EXIST' => 'NOT EXIST',
	];

	/**
	 * Bootstrap the class.
	 *
	 * @internal
	 */
	public static function __init()
	{
		global $wpdb;

		// save wpdb reference for easy access
		self::$wpdb = $wpdb;

		// save mysqli instance to escape strings directly
		if ($wpdb->use_mysqli) {
			self::$mysqli = $wpdb->dbh;
		}
	}

	/**
	 * Start building your WordPress database query. Now in Technicolor!
	 *
	 * @example DB::table('users')->get(5);
	 * @example DB::table('posts', 'p')->newest('p.post_date')->row();
	 *
	 * @see \Mewz\QueryBuilder\Query
	 *
	 * @param string $name The table name, with or without prefix
	 * @param string|true $alias Optional table alias, or true to use $name as provided (without prefixing)
	 *
	 * @return Query
	 */
	public static function table($name, $alias = null)
	{
		return (new Query())->table($name, $alias);
	}

	public static function select(...$columns)
	{
		return (new Query())->select(...$columns);
	}

	public static function insert($table, $data, $type = self::INSERT)
	{
		return (new Query())->table($table)->insert($data, $type);
	}

	/**
	 * Execute a SQL query with optional value bindings.
	 *
	 * @see DB::bind()
	 *
	 * @param string $sql
	 * @param mixed ...$values
	 *
	 * @return int|false
	 */
	public static function query($sql, ...$values)
	{
		if ($values) {
			$sql = self::bind($sql, ...$values);
		}

		return self::$wpdb->query($sql);
	}

	/**
	 * Prepare a SQL statement or phrase by binding raw values to it.
	 *
	 * Can use `DB::RAW` modifier to avoid escaping and quoting values. Useful for preparing LIKE strings.
	 * In this case the returned statement must still be escaped and quoted before using directly in a query.
	 *
	 * @example DB::bind('user_login = ?', $username) => "user_login = 'ninja\'87%'" <-- Escaped
	 * @example DB::bind(DB::RAW, '%?%', $wpdb->esc_like($username)) => "%ninja'87\%%" <-- Still needs escaping
	 *
	 * @param string $sql SQL query string containing ? placeholders for binding values to.
	 * @param mixed ...$values Raw values to be escaped, quoted and inserted into the query.
	 *                         Arrays will be converted into lists, e.g. (1, 2.3, 'etc')
	 *
	 * @return string The prepared SQL string, ready to rock 'n roll.
	 */
	public static function bind($sql, ...$values)
	{
		if ($sql === self::RAW) {
			$sql = array_shift($values);
		} elseif ($values) {
			foreach ($values as &$value) {
				$value = self::prepare_value($value);
			}
		}

		if ($values) {
			$fragments = explode('?', $sql);
			$last_index = count($fragments) - 1;

			if ($last_index === 0) {
				return $sql;
			}

			$sql = '';

			for ($i = 0; $i < $last_index; $i++) {
				if (isset($values[$i])) {
					$sql .= $fragments[$i] . $values[$i];
				} else {
					$sql .= $fragments[$i] . '?';
				}
			}

			$sql .= $fragments[$last_index];
		}

		return $sql;
	}

	/**
	 * Build a formatted and escaped SQL condition to be used in a WHERE or HAVING clause.
	 *
	 * @example DB::where('name', $name) => "name = 'snowball'"
	 * @example DB::where('name', 'like', '%?%', $name) => "name = '%snowball%'"
	 * @example DB::where('breed', ['tabby', 'bengal', $breed]) => "breed IN ('tabby', 'bengal', 'maine coon')"
	 * @example DB::where('cats.age', '>=', 3) => "cats.age >= 3"
	 * @example DB::where('age', 'NOT BETWEEN', 7, 9) => "age NOT BETWEEN 7 AND 9"
	 * @example DB::where('cuteness', '!=', null) => "cuteness IS NOT NULL"
	 * @example DB::where(DB::NOT, 'breed', ['tabby', 'bengal', $breed]) => "breed NOT IN ('tabby', 'bengal', 'maine coon')"
	 * @example DB::where(DB::NOT, 'age', 'BETWEEN', 7, 9) => "age NOT BETWEEN 7 AND 9"
	 * @example DB::where(DB::NOT, 'cuteness', false) => "cuteness IS NOT FALSE"
	 * @example DB::where(DB::NOT, 'cuteness', '=', false) => "NOT cuteness = FALSE"
	 *
	 * @param string $column
	 * @param mixed ...$value
	 *
	 * @return int|false
	 */
	public static function where($column, ...$value)
	{
		$not_modifier = false;

		if ($column === self::NOT) {
			$not_modifier = true;
			$column = array_shift($value);
		}

		$value_count = count($value);

		if ($value_count > 1) {
			$operator = strtoupper($value[0]);
			$operand = $value[1];
			$prepend_not = $not_modifier;

			if ($not_modifier && isset(self::$not_operators[$operator])) {
				$operator = self::$not_operators[$operator];
				$prepend_not = false;
			}

			if (in_array($operator, ['LIKE', 'NOT LIKE'])) {
				if ($value_count > 2) {
					$like_values = array_slice($value, 2);

					foreach ($like_values as &$like_val) {
						if (is_string($like_val)) {
							$like_val = self::$wpdb->esc_like($like_val);
						}
					}

					$operand = self::bind(self::RAW, $operand, ...$like_values);
				}

				return "$column $operator " . self::prepare_value($operand);
			}

			if ($operand === null && $operator === '=') {
				$operand = 'NULL';
				$operator = 'IS';
			} else {
				$operand = self::prepare_value($operand);
			}

			if ($value_count > 2) {
				return "$column $operator $operand AND " . self::prepare_value($value[2]);
			} elseif ($prepend_not) {
				return "NOT $column $operator $operand";
			} else {
				return "$column $operator $operand";
			}
		} elseif ($value[0] === null) {
			return $not_modifier ? "$column IS NOT NULL" : "$column IS NULL";
		} else {
			$operand = $value[0];
			$operator = is_array($operand) ? 'IN' : '=';
			$operand = self::prepare_value($operand);

			if ($not_modifier) {
				if ($operator === 'IN') {
					$operator = 'NOT IN';
				} else {
					return "NOT $column $operator $operand";
				}
			}

			return "$column $operator $operand";
		}
	}

	public static function prefix($table, $check_prefix = false)
	{
		if (!$check_prefix || strpos($table, self::$wpdb->prefix) !== 0) {
			$table = self::$wpdb->prefix . $table;
		}

		return $table;
	}

	/**
	 * Escapes special characters in a string for use in a SQL statement.
	 *
	 * Roughly 10x faster than {@see esc_sql()} since we're not worrying
	 * about arrays, and more importantly we don't need to replace all
	 * '%' characters because we're not using {@see wpdb::prepare()}.
	 *
	 * Calls {@see mysqli::real_escape_string()} if using {@see \mysqli},
	 * otherwise falls back to calling {@see wpdb::_real_escape()}.
	 *
	 * @param string $string
	 *
	 * @return string
	 */
	public static function esc($string)
	{
		if (self::$mysqli !== null) {
			return self::$mysqli->real_escape_string($string);
		} else {
			return self::$wpdb->_real_escape($string);
		}
	}

	/**
	 * Converts, escapes and quotes a value for direct use in a SQL statement.
	 *
	 * PHP data types are converted to their appropriate SQL counterparts,
	 * i.e. null = NULL, bool = TRUE/FALSE, string = 'string', number = 123
	 *
	 * Integer strings will not be quoted. All other numerical strings will be quoted.
	 *
	 * Arrays are flattened into a SQL list, e.g. (1, 2.34, TRUE, ('a', 'b', 'etc'))
	 *
	 * Other non-scalar data types, such as objects, are not supported.
	 *
	 * @see DB::esc()
	 *
	 * @param mixed $value
	 *
	 * @return string
	 */
	public static function prepare_value($value)
	{
		if ($value === null) {
			$value = 'NULL';
		} elseif (is_string($value)) {
			if ($value !== (string)(int)$value) {
				$value = "'" . self::esc($value) . "'";
			}
		} elseif (is_array($value)) {
			foreach ($value as &$item) {
				$item = self::prepare_value($item);
			}

			$value = '(' . implode(', ', $value) . ')';
		} elseif (is_bool($value)) {
			$value = $value ? 'TRUE' : 'FALSE';
		} else {
			$value = (string)$value;
		}

		return $value;
	}

	/**
	 * Start a new database transaction.
	 */
	public static function transaction()
	{
		self::$wpdb->query('START TRANSACTION');
	}

	/**
	 * Commit a database transaction.
	 */
	public static function commit()
	{
		self::$wpdb->query('COMMIT');
	}

	/**
	 * Rollback a database transaction.
	 */
	public static function rollback()
	{
		self::$wpdb->query('ROLLBACK');
	}
}

DB::__init();
