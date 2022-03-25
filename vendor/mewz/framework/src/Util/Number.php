<?php
namespace Mewz\Framework\Util;

class Number
{
	public static function float($number)
	{
		return (float)self::period_decimal($number);
	}

	public static function period_decimal($number)
	{
		return str_replace(',', '.', $number);
	}

	public static function local_format($number)
	{
		return rtrim(rtrim(number_format_i18n($number, 10), '0'), '.,');
	}
}
