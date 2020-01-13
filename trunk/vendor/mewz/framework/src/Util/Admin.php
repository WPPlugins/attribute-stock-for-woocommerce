<?php
namespace Mewz\Framework\Util;

class Admin
{
	public static function render_notice($type, $message, $escape = true)
	{
		?><div class="notice notice-<?= esc_attr($type) ?> is-dismissible">
			<p><?= $escape ? esc_html($message) : $message ?></p>
			<button type="button" class="notice-dismiss"><span class="screen-reader-text"><?= esc_html__('Dismiss this notice.') ?></span></button>
		</div><?php
	}
}
