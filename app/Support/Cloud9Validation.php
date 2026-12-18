<?php

namespace App\Support;

use Carbon\Carbon;

class Cloud9Validation
{
    public const NAME_REGEX = '/^[\p{L}\p{M}]+(?:[ .][\p{L}\p{M}]+)*\.?$/u';
    public const ORG_REGEX = '/^[\p{L}\p{M}0-9]+(?:[ .,&\-()]+[\p{L}\p{M}0-9]+)*\)?$/u';
    public const DESIGNATION_REGEX = '/^[\p{L}\p{M}0-9]+(?:[ .,&\-\/()]+[\p{L}\p{M}0-9]+)*\)?$/u';
    public const PHONE_REGEX = '/^[6-9][0-9]{9}$/';
    public const UNSAFE_REGEX = '/(<|>|<\/|javascript:|vbscript:|data:|on\w+\s*=|--|;|\/\*|\*\/|`|\$\(|\$\{|&#|%3c|%3e|\||\{|\})/i';

    /**
     * Strip control characters, trim, and collapse repeated inner whitespace.
     */
    public static function clean(?string $value): string
    {
        if ($value === null) {
            return '';
        }

        $stripped = preg_replace('/[\x00-\x1F\x7F]/u', '', $value) ?? '';
        $collapsed = preg_replace('/\s+/u', ' ', trim($stripped)) ?? '';

        return $collapsed;
    }

    /**
     * Normalise an Indian mobile number to plain 10 digits.
     */
    public static function normalizePhone(?string $value): string
    {
        $digits = preg_replace('/[\s\-()]/', '', self::clean($value)) ?? '';

        if (str_starts_with($digits, '+91')) {
            $digits = substr($digits, 3);
        } elseif (strlen($digits) === 12 && str_starts_with($digits, '91')) {
            $digits = substr($digits, 2);
        } elseif (strlen($digits) === 11 && str_starts_with($digits, '0')) {
            $digits = substr($digits, 1);
        }

        return $digits;
    }

    /**
     * Check whether a string contains unsafe HTML/XSS/SQL/code tokens.
     */
    public static function hasUnsafeChars(string $value): bool
    {
        return preg_match(self::UNSAFE_REGEX, $value) === 1;
    }

    /**
     * Check whether a name is made of a single repeated character (e.g. "aaaa") or only dots.
     */
    public static function isDegenerateName(string $value): bool
    {
        $lettersOnly = preg_replace('/[ .]+/u', '', $value) ?? '';
        if ($lettersOnly === '') {
            return true;
        }

        return preg_match('/^(.)\1+$/u', mb_strtolower($lettersOnly)) === 1;
    }

    /**
     * Compute age in full years as on 31 December 2027.
     */
    public static function ageOnCutoff(string $dob): int
    {
        return Carbon::parse($dob)->diffInYears(Carbon::create(2027, 12, 31));
    }
}
