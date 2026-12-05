<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RegistrationSetting extends Model
{
    protected $fillable = [
        'base_fee',
        'guest_fee',
        'currency',
    ];

    protected function casts(): array
    {
        return [
            'base_fee' => 'decimal:2',
            'guest_fee' => 'decimal:2',
        ];
    }

    /**
     * Get or initialize the global registration pricing settings.
     */
    public static function current(): self
    {
        return self::firstOrCreate([], [
            'base_fee' => 795.00,
            'guest_fee' => 150.00,
            'currency' => 'USD',
        ]);
    }
}
