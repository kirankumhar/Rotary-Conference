<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RegistrationPricingTier extends Model
{
    use HasFactory;

    protected $fillable = [
        'key',
        'label',
        'goa_launch_price',
        'early_bird_price',
        'regular_price',
        'last_call_price',
        'sort_order',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'goa_launch_price' => 'decimal:2',
            'early_bird_price' => 'decimal:2',
            'regular_price' => 'decimal:2',
            'last_call_price' => 'decimal:2',
            'sort_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Format this tier in the Cloud 9 frontend structure.
     *
     * @return array<string, mixed>
     */
    public function toCloud9Array(): array
    {
        return [
            'id' => $this->id,
            'key' => $this->key,
            'label' => $this->label,
            'prices' => [
                'goa_launch' => (float) $this->goa_launch_price,
                'early_bird' => (float) $this->early_bird_price,
                'regular' => (float) $this->regular_price,
                'last_call' => (float) $this->last_call_price,
            ],
        ];
    }
}
