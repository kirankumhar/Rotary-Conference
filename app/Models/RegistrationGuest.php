<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RegistrationGuest extends Model
{
    use HasFactory;

    protected $fillable = [
        'registration_id',
        'full_name',
        'call_name',
        'email',
        'relationship',
        'is_adult',
        'dietary_restriction',
        'special_needs',
        'fee',
    ];

    protected function casts(): array
    {
        return [
            'is_adult' => 'boolean',
            'fee' => 'decimal:2',
        ];
    }

    public function registration(): BelongsTo
    {
        return $this->belongsTo(Registration::class);
    }
}
