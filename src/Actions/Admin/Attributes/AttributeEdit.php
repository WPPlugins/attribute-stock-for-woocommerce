<?php
namespace Mewz\WCAS\Actions\Admin\Attributes;

use Mewz\WCAS\Util\MatchSets;

class AttributeEdit extends AttributeTermEdit
{
	public function __hooks()
	{
		add_action('woocommerce_after_add_attribute_fields', [$this, 'display_add_attribute_fields']);
		add_action('woocommerce_after_edit_attribute_fields', [$this, 'display_edit_attribute_fields']);
	}

	public function display_add_attribute_fields()
	{
		$this->view->render('admin/attributes/add-fields', ['attribute_level' => true]);
	}

	public function display_edit_attribute_fields()
	{
		$stocks = MatchSets::query_stock($_GET['edit'], null, 'edit');

		$this->display_edit_fields($stocks, [
			'term' => null,
			'attribute_level' => true,
		]);
	}
}
