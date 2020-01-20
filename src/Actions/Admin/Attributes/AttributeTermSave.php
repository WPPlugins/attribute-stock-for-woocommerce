<?php
namespace Mewz\WCAS\Actions\Admin\Attributes;

use Mewz\Framework\Base\Action;
use Mewz\WCAS\Models\AttributeStock;
use Mewz\WCAS\Util\Attributes;
use Mewz\WCAS\Util\MatchSets;

class AttributeTermSave extends Action
{
	public function __hooks()
	{
		add_action('created_term', [$this, 'created_term'], 10, 3);
		add_action('edited_term', [$this, 'edited_term'], 10, 3);
	}

	public function created_term($term_id, $tt_id, $taxonomy)
	{
		if (strpos($taxonomy, 'pa_') !== 0) return;

		if (empty($_REQUEST['mewz_wcas']['manage_stock'])) {
			$this->add_parent_stock_row($taxonomy, $term_id);
		} else {
			$this->save_attribute_stock('added', $taxonomy, $term_id, $_REQUEST['mewz_wcas']);
		}
	}

	public function edited_term($term_id, $tt_id, $taxonomy)
	{
		if (empty($_REQUEST['mewz_wcas']) || !isset($_REQUEST['taxonomy'], $_REQUEST['tag_ID']) || $_REQUEST['taxonomy'] !== $taxonomy || $_REQUEST['tag_ID'] != $term_id || strpos($taxonomy, 'pa_') !== 0) {
			return;
		}

		$this->save_attribute_stock('updated', $taxonomy, $term_id, $_REQUEST['mewz_wcas']);
	}

	public function save_attribute_stock($action, $attribute, $term_id, $data)
	{
		if ($action === 'added') {
			$stock = new AttributeStock(null, 'edit');
		}
		elseif ($action === 'updated') {
			$stock = new AttributeStock($data['stock_id'], 'edit');

			if ($data['stock_id'] && $stock->trashed()) {
				$stock = new AttributeStock(null, 'edit');
			}
		}
		else return;

		$new = !$stock->id();

		if (!empty($data['manage_stock'])) {
			if ($new) {
				if (!$term_id) {
					$data['title'] = sanitize_text_field($_REQUEST['attribute_label']);
				} else {
					$attribute_label = Attributes::get_attribute_label($attribute);
					$term_label = isset($_REQUEST['tag-name']) ? $_REQUEST['tag-name'] : $_REQUEST['name'];

					$data['title'] = $attribute_label . ': ' . sanitize_text_field($term_label);
				}
			}

			$stock->bind($data);
			$stock->set_enabled();

			$saved = $stock->save();

			if ($saved && $new) {
				$attribute_id = Attributes::get_attribute_id($attribute);

				if (!$term_id) {
					if (!in_array($attribute_id, $stock->meta('attribute_level', false))) {
						$stock->add_meta('attribute_level', $attribute_id);
						$this->cache->invalidate('attribute_level');
					}
				} else {
					MatchSets::add_set($stock->id(), $attribute_id, $term_id);
				}
			}
		} elseif (!$new) {
			$stock->set_enabled(false);
			$stock->save();
		}
	}

	public function add_parent_stock_row($attribute, $term_id)
	{
		$parent_ids = MatchSets::query_stock($attribute, null, 'view', 'id');

		if (count($parent_ids) === 1) {
			return MatchSets::add_set($parent_ids[0], $attribute, $term_id);
		} else {
			return false;
		}
	}
}
