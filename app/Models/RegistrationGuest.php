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
        'guest_type',
        'full_name',
        'call_name',
        'club',
        'designation_2027_28',
        'whatsapp',
        'alternate_contact',
        'is_rotarian',
        'date_of_birth',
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
            'is_rotarian' => 'boolean',
            'date_of_birth' => 'date:Y-m-d',
            'fee' => 'decimal:2',
        ];
    }

    public function registration(): BelongsTo
    {
        return $this->belongsTo(Registration::class);
    }
}
