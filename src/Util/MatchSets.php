<?php
namespace Mewz\WCAS\Util;

use Mewz\Framework\Util\WooCommerce;
use Mewz\QueryBuilder\DB;
use Mewz\WCAS\Models\AttributeStock;

class MatchSets
{
	const SETS_TABLE = 'wc_mewz_wcas_match_sets';
	const ROWS_TABLE = 'wc_mewz_wcas_match_rows';

	/**
	 * @param string $join
	 *
	 * @return \Mewz\QueryBuilder\Query
	 */
	public static function query($join = 'join')
	{
		return DB::table(self::SETS_TABLE, 's')
			->$join(self::ROWS_TABLE, 'r')->on('r.set_id = s.id')
			->distinct();
	}

	/**
	 * @param int|string $attribute
	 * @param int $term_id
	 * @param string $context 'view' or 'edit'
	 * @param string $return 'object' or 'id'
	 *
	 * @return AttributeStock[]|int[]|\Mewz\QueryBuilder\Query
	 */
	public static function query_stock($attribute, $term_id = null, $context = 'view', $return = 'object')
	{
		$attribute_id = Attributes::get_attribute_id($attribute);

		$cache_key = "query_stock_{$attribute_id}_{$term_id}_{$context}";
		$cache_tags = ['match_sets', 'stock', 'attribute_level'];

		$stock_ids = Mewz_WCAS()->cache->get($cache_key, $cache_tags);

		if ($stock_ids === null) {
			$query = DB::table(DB::$wpdb->posts, 'p')
				->left_join(self::SETS_TABLE, 's')->on('s.stock_id = p.ID')
				->left_join(self::ROWS_TABLE, 'r')->on('r.set_id = s.id')
				->asc('p.post_title')
				->distinct();

			if ($term_id === null) {
				$query->left_join(DB::$wpdb->postmeta, 'pm_al')->on('pm_al.post_id = p.ID AND pm_al.meta_key = ?', 'attribute_level')
					->where('pm_al.meta_value', $attribute_id);
			} else {
				$query->where('r.attribute_id', $attribute_id)
					->where('r.term_id', $term_id);

				if ($context === 'edit') {
					$query->left_join(DB::$wpdb->postmeta, 'pm_al')->on('pm_al.post_id = p.ID AND pm_al.meta_key = ? AND pm_al.meta_value = ?', 'attribute_level', $attribute_id)
						->is_null('pm_al.meta_value');
				}
			}

			if ($context === 'view') {
				$query->where('p.post_status', 'publish');
			} else {
				$query->where('p.post_status', '!=', 'trash');
			}

			$stock_ids = $query->col('p.ID');

			// in view context, only return attribute term level stocks if any exist
			if ($term_id !== null && $context === 'view' && $stock_ids) {
				$attr_level_ids = DB::table(DB::$wpdb->postmeta)
					->where('post_id', $stock_ids)
					->where('meta_key', 'attribute_level')
					->where('meta_value', $attribute_id)
					->col('post_id');

				if (count($attr_level_ids) !== count($stock_ids)) {
					$stock_ids = array_values(array_diff($stock_ids, $attr_level_ids));
				}
			}

			Mewz_WCAS()->cache->set($cache_key, $stock_ids, $cache_tags);
		}

		if (!$stock_ids) return $stock_ids;

		if ($return === 'object') {
			$stocks = [];

			foreach ($stock_ids as $stock_id) {
				$stock = AttributeStock::instance($stock_id, $context);

				if ($stock->exists()) {
					$stocks[] = $stock;
				}
			}

			return $stocks;
		} else {
			return $stock_ids;
		}
	}

	/**
	 * Finds all attribute stock items that match a set of attributes.
	 * Does not check if stock items actually exist and are enabled, so results must always be validated.
	 *
	 * @param array $attribute_data Key/value pairs where key is an attribute id/name/taxonomy
	 *                              and value is a term id/slug or an array of term ids and/or slugs
	 *
	 * @return array|false
	 */
	public static function match_stock($attribute_data)
	{
		global $wpdb;

		if (!$attribute_data) return false;

		$attribute_data = Attributes::get_attribute_id_sets($attribute_data);

		$cache_key = 'match_stock_' . md5(json_encode($attribute_data));
		$cache_tags = ['match_sets', 'stock'];

		$matches = Mewz_WCAS()->cache->get($cache_key, $cache_tags);

		if ($matches === null) {
			$conditions = [];

			foreach ($attribute_data as $attribute_id => $term_ids) {
				foreach ($term_ids as $term_id) {
					$condition = 'r.attribute_id = ' . $attribute_id . ' AND r.term_id ';
					$condition .= $term_id ? 'IN (' . $term_id . ', 0)' : '= 0';

					$conditions[] = "($condition)";
				}
			}

			if (!$conditions) return [];

			$conditions = implode("\nOR ", $conditions);

			$attributes_table = $wpdb->prefix . self::ROWS_TABLE;
			$sets_table = $wpdb->prefix . self::SETS_TABLE;

			// not using query builder here to save a little bit on performance as it's a fairly complex query
			// and this method will often be called many times in a row (e.g. when updating several orders at once)
			$query = "
				SELECT *
				FROM (
					SELECT s.stock_id, r.set_id, s.multiplier
					FROM {$sets_table} s
					JOIN {$attributes_table} r ON r.set_id = s.id
					WHERE {$conditions}
					GROUP BY r.set_id
					HAVING COUNT(r.id) = (
						SELECT COUNT(*) FROM {$attributes_table} r2
						WHERE r2.set_id = r.set_id
					)
					ORDER BY s.priority
				) matches
				GROUP BY stock_id
			";

			$matches = $wpdb->get_results($query, ARRAY_A);

			if ($matches) {
				foreach ($matches as &$match) {
					$match['stock_id'] = (int)$match['stock_id'];
					$match['set_id'] = (int)$match['set_id'];
					$match['multiplier'] = $match['multiplier'] === '' ? 1 : (float)$match['multiplier'];
				}
			}

			Mewz_WCAS()->cache->set($cache_key, $matches, $cache_tags);
		}

		/**
		 * IMPORTANT: Attribute stock match results are cached by {@see Products::get_stock_limits()}.
		 * Ensure that 'product_stock_limits' cache is cleared/invalidated accordingly if modifying
		 * these results with external data source(s).
		 *
		 * By default 'product_stock_limits' cache is refreshed when either attribute stock, match sets,
		 * or the specific product is modified using appropriate methods.
		 */
		$matches = apply_filters('mewz_wcas_stock_matches', $matches, $attribute_data);

		return $matches;
	}

	/**
	 * @param int $stock_id
	 * @param string $context
	 *
	 * @return array [set_id] => [multiplier, rows[] => [attribute, term]]
	 */
	public static function get_sets($stock_id, $context = 'view')
	{
		$cache_key = "match_sets_{$stock_id}_{$context}_" . WooCommerce::get_cache_incr('woocommerce-attributes');
		$sets = Mewz_WCAS()->cache->get($cache_key, 'match_sets');

		if ($sets === null) {
			$sets = [];

			$results = self::query()
				->select('r.set_id', 'r.id row_id', 's.multiplier', 'r.attribute_id', 'r.term_id')
				->asc('s.priority')
				->find_all('s.stock_id', $stock_id);

			if ($results) {
				$attributes = Attributes::get_attributes();

				foreach ($results as $result) {
					$set_id = (int)$result['set_id'];

					if (!isset($sets[$set_id])) {
						$multiplier = $result['multiplier'];

						if ($context === 'view') {
							$multiplier = $multiplier === '' ? 1 : (float)$multiplier;
						}

						$sets[$set_id] = [
							'multiplier' => $multiplier,
							'rows' => [],
						];
					}

					$attribute_id = (int)$result['attribute_id'];

					if (isset($attributes[$attribute_id])) {
						$sets[$set_id]['rows'][$attribute_id] = [
							'attribute' => $attribute_id,
							'term' => (int)$result['term_id'],
						];
					}
				}

				$row_sort_callback = static function($row1, $row2) use ($attributes) {
					return strnatcmp(
						$attributes[$row1['attribute']]['label'],
						$attributes[$row2['attribute']]['label']
					);
				};

				foreach ($sets as $set_id => &$set) {
					$row_count = count($set['rows']);

					if ($row_count === 0) {
						unset($sets[$set_id]);
					} elseif ($row_count > 1) {
						usort($set['rows'], $row_sort_callback);
					} else {
						$set['rows'] = array_values($set['rows']);
					}
				}
			}

			Mewz_WCAS()->cache->set($cache_key, $sets, 'match_sets');
		}

		if ($context === 'view') {
			$sets = apply_filters('mewz_wcas_get_match_sets', $sets, $stock_id);
		}

		return $sets;
	}

	/**
	 * @param int $stock_id
	 * @param array $sets Set format: [multiplier, priority, rows[] => [attribute, term]]
	 */
	public static function save_sets($stock_id, $sets)
	{
		self::delete_sets($stock_id, false);

		$priority = 0;
		$is_pro = Mewz_WCAS()->is_pro();

		foreach ($sets as $set) {
			// make sure the set has at least one non-empty row
			if (!$set['rows'] || !array_filter(array_column($set['rows'], 'attribute'))) {
				continue;
			}

			if ($is_pro && isset($set['multiplier']) && $set['multiplier'] !== '') {
				$multiplier = is_string($set['multiplier']) ? (float)trim($set['multiplier']) : $set['multiplier'];
			} else {
				$multiplier = '';
			}

			$priority = isset($set['priority']) ? (int)$set['priority'] : $priority + 1;

			$set_id = DB::insert(self::SETS_TABLE, [
				'stock_id' => $stock_id,
				'multiplier' => $multiplier,
				'priority' => $priority,
			]);

			$attribute_rows = [];

			foreach ($set['rows'] as $row) {
				if (!empty($row['attribute']) && isset($row['term']) && $row['term'] !== '' && (int)$row['term'] >= 0) {
					$attribute_rows[] = [
						'set_id' => $set_id,
						'attribute_id' => (int)$row['attribute'],
						'term_id' => (int)$row['term'],
					];
				}
			}

			DB::insert(self::ROWS_TABLE, $attribute_rows);
		}

		Mewz_WCAS()->cache->invalidate('match_sets');

		do_action('mewz_wcas_match_sets_saved', $stock_id, $sets);
	}

	/**
	 * @param int $stock_id
	 * @param int|string $attribute
	 * @param int $term_id
	 *
	 * @return int The new set ID
	 */
	public static function add_set($stock_id, $attribute, $term_id)
	{
		$attribute_id = Attributes::get_attribute_id($attribute);

		$max_priority = DB::table(self::SETS_TABLE)
			->where('stock_id', $stock_id)
			->val('MAX(priority) priority');

		$priority =  $max_priority ? $max_priority + 1 : 1;

		$set_id = DB::insert(self::SETS_TABLE, [
			'stock_id' => $stock_id,
			'multiplier' => '',
			'priority' => $priority,
		]);

		$row_id = DB::insert(self::ROWS_TABLE, [
			'set_id' => $set_id,
			'attribute_id' => $attribute_id,
			'term_id' => $term_id,
		]);

		return compact('set_id', 'row_id');
	}

	/**
	 * @param int $stock_id
	 * @param bool $invalidate_cache
	 */
	public static function delete_sets($stock_id, $invalidate_cache = true)
	{
		self::query()->table('r', true)->where('s.stock_id', $stock_id)->delete();

		// reset id auto increments to next highest values
		DB::table(self::SETS_TABLE)->alter('AUTO_INCREMENT = 1');
		DB::table(self::ROWS_TABLE)->alter('AUTO_INCREMENT = 1');

		if ($invalidate_cache) {
			Mewz_WCAS()->cache->invalidate('match_sets');
		}

		do_action('mewz_wcas_match_sets_deleted', $stock_id);
	}

	public static function delete_rows($attribute, $term_id = null, $trash_stock = false)
	{
		$attribute_id = Attributes::get_attribute_id($attribute);

		// get affected stock ids
		$query = self::query()->where('r.attribute_id', $attribute_id);

		if ($term_id !== null) {
			$query->where('r.term_id', $term_id);
		}

		$stock_ids = $query->col('s.stock_id');
		if (!$stock_ids) return;

		// delete all matching attribute match-set rows
		$query = DB::table(self::ROWS_TABLE)->where('attribute_id', $attribute_id);

		if ($term_id !== null) {
			$query->where('term_id', $term_id);
		}

		$deleted_rows = $query->delete();
		if (!$deleted_rows) return;

		DB::table(self::ROWS_TABLE)->alter('AUTO_INCREMENT = 1');

		// invalidate all caches with the 'match_sets' tag
		Mewz_WCAS()->cache->invalidate('match_sets');

		// delete empty match sets remaining
		$query = self::query('left_join')
			->where('s.stock_id', $stock_ids)
			->is_null('r.id');

		$stock_ids = $query->col('s.stock_id');
		if (!$stock_ids) return;

		$query->delete();

		DB::table(self::SETS_TABLE)->alter('AUTO_INCREMENT = 1');

		// trash empty stocks remaining
		if ($trash_stock) {
			$remaining_stock_ids = DB::table(self::SETS_TABLE)
				->where('stock_id', $stock_ids)
				->distinct()
				->col('stock_id');

			if ($remaining_stock_ids) {
				$empty_stock_ids = array_diff($stock_ids, $remaining_stock_ids);
			} else {
				$empty_stock_ids = $stock_ids;
			}

			if ($empty_stock_ids) {
				foreach ($empty_stock_ids as $stock_id) {
					// only trash stock if not associated with any other attributes
					if (!metadata_exists('post', $stock_id, 'attribute_level')) {
						(new AttributeStock($stock_id, 'new'))->trash();
					}
				}
			}
		}
	}

	public static function delete_empty_attribute_level_stocks($attribute, $permanent = false)
	{
		$attribute_id = Attributes::get_attribute_id($attribute);

		$args = [
			'meta_key' => 'attribute_level',
			'meta_value' => $attribute_id,
		];

		$stock_ids = AttributeStock::query($args, 'edit', 'id');

		if ($stock_ids) {
			foreach ($stock_ids as $stock_id) {
				if (count(get_post_meta($stock_id, 'attribute_level')) === 1 && !self::get_sets($stock_id, 'edit')) {
					(new AttributeStock($stock_id, 'new'))->delete($permanent);
				}
			}
		}

		AttributeStock::delete_all_meta('attribute_level', $attribute_id);

		Mewz_WCAS()->cache->invalidate('attribute_level');
	}

	public static function get_stock_attributes($post_status = 'all')
	{
		if ($post_status === 'all') {
			$post_status = ['publish', 'draft'];
		}

		$rows = self::query()
			->join(DB::$wpdb->posts, 'p')->on('p.ID = s.stock_id')
			->left_join(DB::$wpdb->postmeta, 'pm_al')->on('pm_al.post_id = p.ID AND pm_al.meta_key = ?', 'attribute_level')
			->where('p.post_status', $post_status)
			->select('r.attribute_id', 'r.term_id')
			->distinct()
			->get();

		$attr_level_ids = DB::table(DB::$wpdb->postmeta, 'pm')
			->join(DB::$wpdb->posts, 'p')->on('p.ID = pm.post_id')
			->where('p.post_type', 'mewz_attribute_stock')
			->where('p.post_status', $post_status)
			->where('pm.meta_key', 'attribute_level')
			->distinct()
			->col('pm.meta_value');

		$attributes = [];

		if ($rows) {
			foreach ($rows as $row) {
				$attributes[$row['attribute_id']][$row['term_id']] = (int)$row['term_id'];
			}
		}

		if ($attr_level_ids) {
			foreach ($attr_level_ids as $attr_id) {
				if (!isset($attributes[$attr_id])) {
					$attributes[$attr_id] = [];
				}
			}
		}

		return $attributes;
	}

	/**
	 * @param int $stock_id
	 * @param int|string $attribute
	 * @param int $term_id
	 *
	 * @return float
	 */
	public static function get_term_quantity_multiplier($stock_id, $attribute, $term_id)
	{
		$attribute_id = Attributes::get_attribute_id($attribute);

		$multiplier = self::query()
			->where('s.stock_id', $stock_id)
			->where('r.attribute_id', $attribute_id)
			->where('r.term_id', $term_id)
			->asc('s.priority')
			->val('s.multiplier');

		return $multiplier === null ? 1.00 : (float)$multiplier;
	}

	/**
	 * @param AttributeStock|int $stock
	 * @param int|string $attribute
	 * @param int $term_id
	 *
	 * @return float
	 */
	public static function get_term_available_quantity($stock, $attribute, $term_id)
	{
		if (!$stock instanceof AttributeStock) {
			$stock = AttributeStock::instance($stock);
		}

		$multiplier = self::get_term_quantity_multiplier($stock->id(), $attribute, $term_id);

		if ($multiplier == 1) {
			return $stock->quantity();
		} else {
			return floor($stock->quantity() / $multiplier);
		}
	}

	/**
	 * @param AttributeStock|int $stock
	 * @param int|string $attribute
	 * @param int $term_id
	 *
	 * @return float
	 */
	public static function get_term_display_quantity($stock, $attribute, $term_id)
	{
		$available = self::get_term_available_quantity($stock, $attribute, $term_id);
		$quantity = $stock->quantity();

		if ($available != $stock->quantity()) {
			$available .= ' (' . $quantity . ')';
		}

		return $available;
	}

	/**
	 * @param int[] $stock_ids
	 * @param int|string $attribute_id
	 * @param int $term_id
	 *
	 * @return string
	 */
	public static function get_quantity_range($stock_ids, $attribute_id, $term_id = null)
	{
		$quantities = [];

		foreach ($stock_ids as $stock_id) {
			$stock = AttributeStock::instance($stock_id);

			// show available stock for terms of attribute-level stock when displaying a quantity range
			if ($term_id && in_array($attribute_id, $stock->meta('attribute_level', false))) {
				$quantities[] = self::get_term_available_quantity($stock_id, $attribute_id, $term_id);
			} else {
				$quantities[] = $stock->quantity();
			}
		}

		$min_qty = min($quantities);
		$max_qty = max($quantities);

		if ($min_qty == $max_qty) {
			return $min_qty;
		} else {
			return $min_qty . ' ... ' . $max_qty;
		}
	}
}
