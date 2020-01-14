<?php
defined('ABSPATH') or die;

/**
 * @var Mewz\WCAS\Models\AttributeStock $stock
 * @var string $name
 * @var string $placeholder
 * @var array $options
 */

$value = isset($_REQUEST[$name]) ? $_REQUEST[$name] : '';
?>

<select name="<?= esc_attr($name) ?>" id="filter_<?= esc_attr($name) ?>" class="list-filter list-filter-<?= esc_attr(str_replace('_', '-', $name)) ?>">
	<option value=""><?= esc_html($placeholder) ?></option>
	<?php foreach ($options as $key => $text): ?>
		<option value="<?= esc_attr($key) ?>" <?php selected($key, $value) ?>><?= esc_html($text) ?></option>
	<?php endforeach; ?>
</select>
