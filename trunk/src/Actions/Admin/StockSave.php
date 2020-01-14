<?php
namespace Mewz\WCAS\Actions\Admin;

use Mewz\Framework\Base\Action;
use Mewz\WCAS\Models\AttributeStock;
use Mewz\WCAS\Util\MatchSets;

class StockSave extends Action
{
	public function __hooks()
	{
		add_action('save_post_mewz_attribute_stock', [$this, 'save_attribute_stock'], 10, 2);
		add_action('post_updated', [$this, 'post_updated'], 10, 3);
	}

	public function save_attribute_stock($post_id, $post)
	{
		if (empty($_POST['mewz_wcas']) || (defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) || $post->post_type === 'revision') {
			return;
		}

		$stock = new AttributeStock($post, 'edit');
		if (!$stock->exists()) return;

		$data = wp_unslash($_POST['mewz_wcas']);

		// checkbox values
		$data['enabled'] = !empty($data['enabled']);

		// reset slug to title
		if ($stock->slug() !== ($slug = sanitize_title($post->post_title))) {
			$data['slug'] = wp_unique_post_slug($slug, $post->ID, $post->post_status, $post->post_type, $post->post_parent);
		}

		// pro-only fields
		if ($this->plugin->is_pro) {
			$data['limit_products'] = !empty($data['limit_products']);

			if (empty($data['product_types'])) {
				$data['product_types'] = [];
			}
		} else {
			unset(
				$data['product_types'],
				$data['low_stock'],
				$data['limit_products']
			);
		}

		$stock->bind($data);
		$stock->save(true);

		if (!empty($_POST['mewz_wcas_attributes'])) {
			$attr_data = $_POST['mewz_wcas_attributes'];

			// don't allow setting multiplier if not pro
			if (!$this->plugin->is_pro) {
				foreach ($attr_data as &$set) {
					unset($set['multiplier']);
				}
			}

			MatchSets::save_sets($stock->id(), $attr_data);

			// update attribute level associations
			if ($attr_counts = $this->count_match_set_attributes($attr_data)) {
				$attr_level_ids = $stock->meta('attribute_level', false);
				$attr_level_changed = false;

				foreach ($attr_level_ids as $attr_id) {
					if (isset($attr_counts[$attr_id])) {
						unset($attr_counts[$attr_id]);
					} else {
						$stock->delete_meta('attribute_level', $attr_id);
						$attr_level_changed = true;
					}
				}

				foreach ($attr_counts as $attr_id => $count) {
					if ($count >= 2) {
						$stock->add_meta('attribute_level', $attr_id);
						$attr_level_changed = true;
					}
				}

				if ($attr_level_changed) {
					$this->cache->invalidate('attribute_level');
				}
			}
		}

		// clean up old slugs since we don't need them for attribute stock
		$stock->delete_meta('_wp_old_slug');

		add_filter('redirect_post_location', [$this, 'redirect_post_location'], 10, 2);
	}

	public function redirect_post_location($location, $post_id)
	{
		if (!empty($_REQUEST['referredby']) && strpos($location, 'message=4') !== false && strpos($location, '&back=') === false) {
			$location = add_query_arg(['back' => urlencode(stripslashes($_REQUEST['referredby']))], $location);
		}

	    return $location;
	}

	public function post_updated($post_id, $post_after, $post_before)
	{
		if ($post_after->post_type === 'mewz_attribute_stock') {
			// disable saving '_wp_old_slug' meta as it's not needed for attribute stock posts
			remove_action('post_updated', 'wp_check_for_changed_slugs', 12);
		}
	}

	public function count_match_set_attributes($match_sets)
	{
		$attr_ids = [];

		foreach ($match_sets as $set) {
			foreach ($set['rows'] as $row) {
				$attr_id = (int)$row['attribute'];
				if (!$attr_id) continue;

				if ($row['term']) {
					if (!isset($attr_ids[$attr_id])) {
						$attr_ids[$attr_id] = 1;
					} else {
						$attr_ids[$attr_id]++;
					}
				} else {
					if (!isset($attr_ids[$attr_id])) {
						$attr_ids[$attr_id] = 2;
					} else {
						$attr_ids[$attr_id] += 2;
					}
				}
			}
		}

		return $attr_ids;
	}
}
