<?php
namespace Mewz\WCAS\Actions\Admin\Stock;

use Mewz\Framework\Base\Action;
use Mewz\Framework\Util\Admin;
use Mewz\WCAS\Models\AttributeStock;

class StockBulkActions extends Action
{
	public function __hooks()
	{
		add_filter('bulk_actions-edit-mewz_attribute_stock', [$this, 'bulk_actions']);
		add_filter('handle_bulk_actions-edit-mewz_attribute_stock', [$this, 'handle_bulk_actions'], 10, 3);
		add_filter('bulk_post_updated_messages', [$this, 'bulk_post_updated_messages'], 10, 2);
		add_action('admin_notices', [$this, 'admin_notices']);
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

	public function bulk_post_updated_messages($bulk_messages, $bulk_counts)
	{
		global $bulk_counts;

		$bulk_counts['enabled'] = isset($_REQUEST['enabled']) ? (int)$_REQUEST['enabled'] : 0;
		$bulk_counts['disabled'] = isset($_REQUEST['disabled']) ? (int)$_REQUEST['disabled'] : 0;

		$bulk_messages['mewz_attribute_stock'] = [
			'updated' => _n('%d attribute stock updated.', '%d attribute stocks updated.', $bulk_counts['updated'], 'attribute-stock-for-woocommerce'),
			'locked' => _n('%d attribute stock not updated, somebody is editing it.', '%d attribute stocks not updated, somebody is editing them.', $bulk_counts['locked'], 'attribute-stock-for-woocommerce'),
			'deleted' => _n('%d attribute stock permanently deleted.', '%d attribute stocks permanently deleted.', $bulk_counts['deleted'], 'attribute-stock-for-woocommerce'),
			'trashed' => _n('%d attribute stock moved to the Trash.', '%d attribute stocks moved to the Trash.', $bulk_counts['trashed'], 'attribute-stock-for-woocommerce'),
			'untrashed' => _n('%d attribute stock restored from the Trash.', '%d attribute stocks restored from the Trash.', $bulk_counts['untrashed'], 'attribute-stock-for-woocommerce'),
			'enabled' => _n('%d attribute stock enabled.', '%d attribute stocks enabled.', $bulk_counts['enabled'], 'attribute-stock-for-woocommerce'),
			'disabled' => _n('%d attribute stock disabled.', '%d attribute stocks disabled.', $bulk_counts['disabled'], 'attribute-stock-for-woocommerce'),
			'enabled_none' => __('No disabled attribute stocks to enable.', 'attribute-stock-for-woocommerce'),
			'disabled_none' => __('No enabled attribute stocks to disable.', 'attribute-stock-for-woocommerce'),
		];

	    return $bulk_messages;
	}

	public function admin_notices()
	{
		global $bulk_messages;

		if (!$bulk_messages || (!isset($_REQUEST['enabled']) && !isset($_REQUEST['disabled']))) {
			return;
		}

		$action = isset($_REQUEST['enabled']) ? 'enabled' : 'disabled';

		if (!$_REQUEST[$action]) {
			Admin::display_notice('info', $bulk_messages['mewz_attribute_stock'][$action . '_none']);
		}
	}
}
