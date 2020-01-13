<?php
namespace Mewz\WCAS\Util;

class Attributes
{
	public static function get_attributes($refresh = false)
	{
		static $attributes;

		if ($attributes === null || $refresh) {
			$attribute_list = wc_get_attribute_taxonomies();
			$attributes = [];

			foreach ($attribute_list as $attribute) {
				$id = (int)$attribute->attribute_id;

				$attributes[$id] = [
					'id' => $id,
					'name' => $attribute->attribute_name,
					'label' => $attribute->attribute_label,
				];
			}
		}

		return $attributes;
	}

	public static function get_attributes_js($post_status = 'publish')
	{
	    $attributes = self::get_attributes();

		foreach ($attributes as &$attr) {
			$attr['taxonomy'] = 'pa_' . $attr['name'];

			$attr['terms'] = get_terms([
				'taxonomy' => $attr['taxonomy'],
				'fields' => 'id=>name',
				'hide_empty' => false,
				'update_term_meta_cache' => false,
			]);

			unset($attr['id'], $attr['name']);
		}

	    return $attributes;
	}

	public static function get_attribute($attribute)
	{
		$attribute_id = self::get_attribute_id($attribute);
		if (!$attribute_id) return false;

		$attributes = self::get_attributes();

		return isset($attributes[$attribute_id]) ? $attributes[$attribute_id] : false;
	}

	public static function get_attribute_id($attribute)
	{
		if (is_string($attribute) && $attribute !== (string)(int)$attribute) {
			$attributes = self::get_attributes();

			if (strpos($attribute, 'pa_') === 0) {
				$attribute = substr($attribute, 3);
			}

			foreach ($attributes as $id => $attr) {
			    if ($attr['name'] === $attribute) {
			    	return $id;
			    }
			}

			return false;
		}

		return (int)$attribute;
	}

	public static function get_attribute_name($attribute, $get_taxonomy = false)
	{
		if (is_string($attribute) && $attribute !== (string)(int)$attribute) {
			$is_taxonomy = strpos($attribute, 'pa_') === 0;

			if ($get_taxonomy === $is_taxonomy) {
				return $attribute;
			} else {
				return $get_taxonomy ? 'pa_' . $attribute : substr($attribute, 3);
			}
		} else {
			$attributes = self::get_attributes();

			if (!isset($attributes[$attribute])) {
				return false;
			}

			$attribute_name = $attributes[$attribute]['name'];

			if ($get_taxonomy) {
				$attribute_name = 'pa_' . $attribute_name;
			}

			return $attribute_name;
		}
	}

	public static function get_attribute_label($attribute)
	{
		$taxonomy = self::get_attribute_name($attribute, true);
		if (!$taxonomy) return false;

		return wc_attribute_label($taxonomy);
	}

	public static function get_attribute_id_sets($attribute_data)
	{
		$sets = [];

		foreach ($attribute_data as $attribute => $terms) {
			$attribute_id = self::get_attribute_id($attribute);

			foreach ((array)$terms as $term) {
				if (!$term) {
					$term_id = 0;
				} elseif (is_string($term) && $term !== (string)(int)$term) {
					if (!isset($taxonomy)) {
						$taxonomy = self::get_attribute_name($attribute_id, true);
					}

					$term = get_term_by('slug', $term, $taxonomy);
					$term_id = $term ? $term->term_id : 0;
				} else {
					$term_id = (int)$term;
				}

				$sets[$attribute_id][$term_id] = $term_id;
			}

			sort($sets[$attribute_id]);

			$taxonomy = null;
		}

		ksort($sets);

		return $sets;
	}

	public static function has_catchall(array $attributes)
	{
		foreach ($attributes as $attr => $term) {
			if ($term === '' || $term === 0) {
				return true;
			}
		}

		return false;
	}

	public static function strip_attribute_prefix($attributes)
	{
		$stripped = [];

		foreach ($attributes as $attr => $term) {
			if (!isset($prefixed)) {
				$prefixed = strpos($attr, 'attribute_') === 0;
			}

			if ($prefixed) {
				$attr = substr($attr, 10);
			}

			$stripped[$attr] = $term;
		}

	    return $stripped;
	}

	public static function get_request_attributes()
	{
		if (empty($_REQUEST)) return false;

		$attributes = [];

		foreach ($_REQUEST as $key => $value) {
			if (strpos($key, 'attribute_') === 0) {
				$attributes[substr($key, 10)] = stripslashes($value);
			}
		}

		return $attributes;
	}
}
