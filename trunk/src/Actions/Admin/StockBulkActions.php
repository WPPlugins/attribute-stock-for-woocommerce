<?php
namespace Mewz\WCAS\Actions\Admin;

use Mewz\Framework\Base\Action;
use Mewz\Framework\Util\Admin;
use Mewz\WCAS\Models\AttributeStock;

class StockBulkActions extends Action
{
	public function __hooks()
	{
		add_filter('bulk_actions-edit-mewz_attribute_stock', [$this, 'bulk_actions']);
		add_filter('handle_bulk_actions-edit-mewz_attribute_stock', [$this, 'handle_bulk_actions'], 10, 3);
		add_action('admin_notices', [$this, 'admin_notices']);
		add_filter('bulk_post_updated_messages', [$this, 'bulk_post_updated_messages'], 10, 2);
	}

	public function bulk_actions($actions)
	{
		unset($actions['edit']);

		if (!isset($_REQUEST['post_status']) || $_REQUEST['post_status'] !== 'trash') {
			$status_actions = [];

			if (!isset($_REQUEST['post_status']) || $_REQUEST['post_status'] !== 'publish') {
				$status_actions['enable'] = __('Enable', 'attribute-stock-for-woocommerce');
			}

			if (!isset($_REQUEST['post_status']) || $_REQUEST['post_status'] !== 'draft') {
				$status_actions['disable'] = __('Disable', 'attribute-stock-for-woocommerce');
			}

			$actions = $status_actions + $actions;
		}

		return $actions;
	}

	public function handle_bulk_actions($redirect, $action, $post_ids)
	{
		$redirect = remove_query_arg(['enabled', 'disabled'], $redirect);

		if (in_array($action, ['enable', 'disable'])) {
			$enable = $action === 'enable';
			$updated = 0;

			foreach ($post_ids as $post_id) {
				$stock = new AttributeStock($post_id, 'edit');
				$stock->set_enabled($enable);

				if ($stock->save()) {
					$updated++;
				}
			}

			$redirect = add_query_arg($action . 'd', $updated, $redirect);
		}

		return $redirect;
	}

	public function admin_notices()
	{
		if (!isset($_REQUEST['enabled']) && !isset($_REQUEST['disabled'])) {
			return;
		}

		$action = isset($_REQUEST['enabled']) ? 'enabled' : 'disabled';
		$count = (int)$_REQUEST[$action];

		if ($count > 0) {
			if ($action === 'enabled') {
				$message = _n('%d attribute stock enabled.', '%d attribute stocks enabled.', $count, 'attribute-stock-for-woocommerce');
			} else {
				$message = _n('%d attribute stock disabled.', '%d attribute stocks disabled.', $count, 'attribute-stock-for-woocommerce');
			}

			Admin::display_notice('success', sprintf($message, $count));
		} else {
			if ($action === 'enabled') {
				$message = __('No disabled attribute stocks to enable.', 'attribute-stock-for-woocommerce');
			} else {
				$message = __('No enabled attribute stocks to disable.', 'attribute-stock-for-woocommerce');
			}

			Admin::display_notice('info', sprintf($message, $count));
		}
	}

	public function bulk_post_updated_messages($bulk_messages, $bulk_counts)
	{
		$bulk_messages['mewz_attribute_stock'] = [
			'updated' => _n('%d attribute stock updated.', '%d attribute stocks updated.', $bulk_counts['updated'], 'attribute-stock-for-woocommerce'),
			'locked' => _n('%d attribute stock not updated, somebody is editing it.', '%d attribute stocks not updated, somebody is editing them.', $bulk_counts['locked'], 'attribute-stock-for-woocommerce'),
			'deleted' => _n('%d attribute stock permanently deleted.', '%d attribute stocks permanently deleted.', $bulk_counts['deleted'], 'attribute-stock-for-woocommerce'),
			'trashed' => _n('%d attribute stock moved to the Trash.', '%d attribute stocks moved to the Trash.', $bulk_counts['trashed'], 'attribute-stock-for-woocommerce'),
			'untrashed' => _n('%d attribute stock restored from the Trash.', '%d attribute stocks restored from the Trash.', $bulk_counts['untrashed'], 'attribute-stock-for-woocommerce'),
		];

	    return $bulk_messages;
	}
}
