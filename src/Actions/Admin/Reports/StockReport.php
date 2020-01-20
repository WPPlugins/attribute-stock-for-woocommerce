<?php
namespace Mewz\WCAS\Actions\Admin\Reports;

use Mewz\Framework\Base\Action;
use Mewz\WCAS\Components\AttributeStockReport;

class StockReport extends Action
{
	public function __hooks()
	{
		add_filter('woocommerce_admin_reports', [$this, 'admin_reports']);
	}

	public function __scripts()
	{
		$this->scripts->enqueue_css('@admin/reports');
	}

	public function admin_reports($reports)
	{
		$reports['mewz_attribute_stock'] = [
			'title' => __('Attribute Stock', 'attribute-stock-for-woocommerce'),
			'reports' => [
				'low_in_stock' => [
					'title' => __('Low in stock', 'woocommerce'),
					'description' => '',
					'hide_title' => true,
					'callback' => [$this, 'output_report'],
				],
				'out_of_stock' => [
					'title' => __('Out of stock', 'woocommerce'),
					'description' => '',
					'hide_title' => true,
					'callback' => [$this, 'output_report'],
				],
				'most_stocked' => [
					'title' => __('Most stocked', 'woocommerce'),
					'description' => '',
					'hide_title' => true,
					'callback' => [$this, 'output_report'],
				],
			],
		];

		return $reports;
	}

	public function output_report($type)
	{
		$report = new AttributeStockReport();
		$report->output_report($type);
	}
}
