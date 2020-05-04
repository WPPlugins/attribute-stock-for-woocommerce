<?php
namespace Mewz\Framework\Util;

class Admin
{
	public static function display_notice($type, $message, $dismissible = true, $escape = true)
	{
		$class = 'notice notice-' . $type;

		if ($dismissible) {
			$class .= ' is-dismissible';
		}

		?><div class="<?= $class ?>">
			<p><?= $escape ? esc_html($message) : $message ?></p>

			<?php if ($dismissible): ?>
				<button type="button" class="notice-dismiss"><span class="screen-reader-text"><?= esc_html__('Dismiss this notice.') ?></span></button>
			<?php endif; ?>
		</div><?php
	}
}
