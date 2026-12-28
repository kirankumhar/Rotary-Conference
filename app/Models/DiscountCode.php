<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class DiscountCode extends Model
{
    use HasFactory;

    public const TYPE_PHASE_OVERRIDE = 'phase_override';
    public const TYPE_FLAT = 'flat';
    public const TYPE_PERCENT = 'percent';

    protected $fillable = [
        'code',
        'description',
        'discount_type',
        'target_phase',
        'discount_value',
        'max_uses',
        'used_count',
        'valid_from',
        'valid_until',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'discount_value' => 'decimal:2',
            'max_uses' => 'integer',
            'used_count' => 'integer',
            'valid_from' => 'datetime',
            'valid_until' => 'datetime',
            'is_active' => 'boolean',
        ];
    }

    public static function normalize(string $code): string
    {
        return strtoupper(trim($code));
    }

    public function registrations(): HasMany
    {
        return $this->hasMany(Registration::class);
    }

    public function isValidNow(): bool
    {
        if (! $this->is_active) {
            return false;
        }

        if ($this->valid_from && now()->lt($this->valid_from)) {
            return false;
        }

        if ($this->valid_until && now()->gt($this->valid_until)) {
            return false;
        }

        return true;
    }

    public function hasUsesRemaining(): bool
    {
        if ($this->max_uses === null) {
            return true;
        }

        return $this->used_count < $this->max_uses;
    }

    public function phaseLabel(): ?string
    {
        if (! $this->target_phase) {
            return null;
        }

        $phase = collect(config('cloud9.phases', []))
            ->firstWhere('key', $this->target_phase);

        return $phase['label'] ?? ucfirst(str_replace('_', ' ', $this->target_phase));
    }
}
