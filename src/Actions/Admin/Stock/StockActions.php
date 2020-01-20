<?php
namespace Mewz\WCAS\Actions\Admin\Stock;

use Mewz\Framework\Base\Action;
use Mewz\WCAS\Models\AttributeStock;

class StockActions extends Action
{
	protected $row_actions;

	public function __hooks()
	{
		add_filter('post_row_actions', [$this, 'post_row_actions'], 10, 2);
		add_action('mewz_wcas_stock_row_actions_output', [$this, 'stock_row_actions_output']);

		// custom actions
		add_action('post_action_duplicate', [$this, 'action_duplicate']);
	}

	public function post_row_actions($actions, $post)
	{
		// save default row actions and remove them from display
		if ($post->post_type === 'mewz_attribute_stock') {
			$this->row_actions = $actions;
			$actions = ['' => ''];
		}

		return $actions;
	}

	public function stock_row_actions_output(AttributeStock $stock)
	{
		if (!$this->row_actions) return;

		$actions = [];

		if (!$stock->trashed()) {
			$actions['duplicate'] = [
				'url' => $stock->action_url('duplicate'),
				'title' => __('Duplicate', 'attribute-stock-for-woocommerce'),
			];
		}

		if (isset($this->row_actions['trash'])) {
			$actions['trash'] = [
				'url' => get_delete_post_link($stock->id()),
				'title' => _x('Trash', 'verb'),
			];
		}

		if (isset($this->row_actions['untrash'])) {
			$actions['untrash'] = [
				'url' => wp_nonce_url(admin_url('post.php?post=' . $stock->id() . '&amp;action=untrash'), 'untrash-post_' . $stock->id()),
				'title' => __('Restore'),
			];
		}

		if (isset($this->row_actions['delete'])) {
			$actions['delete'] = [
				'url' => get_delete_post_link($stock->id(), '', true),
				'title' => __('Delete Permanently'),
			];
		}

		$actions = apply_filters('mewz_wcas_stock_list_actions', $actions, $stock, $this->row_actions);

		if ($actions) {
			echo '<span class="stock-row-actions">';

			foreach ($actions as $key => $action) {
				if ($action['url']) {
					echo '<a href="' . esc_url($action['url']) . '" class="action-button action-' . esc_attr($key) . '" title="' . esc_attr($action['title']) . '"></a>';
				}
			}

			echo '</span>';
		}
	}

	public function validate_action($action, $post_id, $cap = 'edit_post')
	{
		global $post, $post_type_object;

		if (!$post_type_object) {
			wp_die(__('Invalid post type.'));
		}

		check_admin_referer("$action|$post_type_object->name|$post_id");

		if (!$post) {
			wp_die(sprintf(__('Sorry, this attribute stock item does not exist. Perhaps it was deleted?', 'attribute-stock-for-woocommerce'), $action));
		}

		if (!current_user_can($cap, $post_id)) {
			wp_die(__('Sorry, you are not allowed to do that.', 'attribute-stock-for-woocommerce'));
		}
	}

	public function action_duplicate($post_id)
	{
		$this->validate_action('duplicate', $post_id);

		$stock = AttributeStock::instance($post_id, 'edit');
		$stock_copy = $stock->duplicate();

		$message = sprintf(__('%s has been duplicated.', 'attribute-stock-for-woocommerce'), $stock->title());

		wp_redirect(add_query_arg('success', $message, $stock_copy->edit_url()));
		die;
	}
}
