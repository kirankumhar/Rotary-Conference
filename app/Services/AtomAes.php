<?php

namespace App\Services;

class AtomAes
{
    private const CIPHER = 'aes-256-cbc';

    // Official NTT Atom OTS v1.1 IV: bytes 0x00..0x0F
    private const IV = "\x00\x01\x02\x03\x04\x05\x06\x07\x08\x09\x0a\x0b\x0c\x0d\x0e\x0f";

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
