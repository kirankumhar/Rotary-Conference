<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Pass extends Model
{
    use HasFactory;

    public const STATUS_ACTIVE = 'active';
    public const STATUS_REVOKED = 'revoked';

    protected $fillable = [
        'registration_id',
        'registration_guest_id',
        'pass_number',
        'pass_token',
        'pass_type',
        'holder_name',
        'category_label',
        'club_name',
        'dietary_restriction',
        'status',
        'issued_at',
        'revoked_at',
    ];

    protected function casts(): array
    {
        return [
            'issued_at' => 'datetime',
            'revoked_at' => 'datetime',
        ];
    }

    public function registration(): BelongsTo
    {
        return $this->belongsTo(Registration::class);
    }

    public function guest(): BelongsTo
    {
        return $this->belongsTo(RegistrationGuest::class, 'registration_guest_id');
    }

    public function scanLogs(): HasMany
    {
        return $this->hasMany(PassScanLog::class)->latest('scanned_at');
    }

    public function isActive(): bool
    {
        return $this->status === self::STATUS_ACTIVE;
    }

    public function isRevoked(): bool
    {
        return $this->status === self::STATUS_REVOKED;
    }

    public function isPrimaryDelegate(): bool
    {
        return $this->registration_guest_id === null;
    }

    public function lastAllowedScanAt(string $checkpoint): ?PassScanLog
    {
        return $this->scanLogs()
            ->where('checkpoint', $checkpoint)
            ->where('result', PassScanLog::RESULT_ALLOWED)
            ->first();
    }
}
