<?php

namespace App\Services;

class AtomAes
{
    private const CIPHER = 'aes-256-cbc';

    private const IV = '0123456789ABCDEF';

    public function encrypt(string $plainText, string $key): string
    {
        $derivedKey = hash_pbkdf2('sha512', $key, $key, 65536, 32, true);
        $raw = openssl_encrypt($plainText, self::CIPHER, $derivedKey, OPENSSL_RAW_DATA, self::IV);

        return strtoupper(bin2hex($raw !== false ? $raw : ''));
    }

    public function decrypt(string $hexCipherText, string $key): string
    {
        $derivedKey = hash_pbkdf2('sha512', $key, $key, 65536, 32, true);
        $binary = hex2bin(trim($hexCipherText));
        if ($binary === false) {
            return '';
        }

        $plain = openssl_decrypt($binary, self::CIPHER, $derivedKey, OPENSSL_RAW_DATA, self::IV);

        return $plain !== false ? $plain : '';
    }
}
