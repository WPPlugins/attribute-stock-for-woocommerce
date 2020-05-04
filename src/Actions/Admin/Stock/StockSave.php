<?php
namespace Mewz\WCAS\Actions\Admin\Stock;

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

		// empty field values
		$data['enabled'] = !empty($data['enabled']);

		if (empty($data['product_types'])) {
			$data['product_types'] = [];
		}

		if (!$this->plugin->is_lite()) {
			$data['limit_products'] = !empty($data['limit_products']);
		}

		// reset slug to title
		if ($stock->slug() !== ($slug = sanitize_title($post->post_title))) {
			$data['slug'] = wp_unique_post_slug($slug, $post->ID, $post->post_status, $post->post_type, $post->post_parent);
		}

		$stock->bind($data);
		$stock->save(true);

		if (isset($_POST['mewz_wcas_attributes'])) {
			MatchSets::save_sets($stock->id(), $_POST['mewz_wcas_attributes']);
		}

		// clean up old slugs since they're not needed for attribute stock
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
}
