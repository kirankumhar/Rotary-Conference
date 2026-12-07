<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Registration extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'registration_code',
        'current_step',
        'address_line',
        'city',
        'state',
        'postal_code',
        'country',
        'call_name',
        'phone',
        'emergency_contact_name',
        'emergency_contact_phone',
        'classification',
        'dietary_restriction',
        'special_needs',
        'volunteer_sergeant_at_arms',
        'opt_out_personal_info_sharing',
        'accepted_policies_at',
        'currency',
        'base_fee',
        'total_amount',
        'payment_option',
        'payment_status',
        'status',
        'confirmed_at',
        'final_submitted_at',
    ];

    protected function casts(): array
    {
        return [
            'volunteer_sergeant_at_arms' => 'boolean',
            'opt_out_personal_info_sharing' => 'boolean',
            'accepted_policies_at' => 'datetime',
            'confirmed_at' => 'datetime',
            'final_submitted_at' => 'datetime',
            'base_fee' => 'decimal:2',
            'total_amount' => 'decimal:2',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function guests(): HasMany
    {
        return $this->hasMany(RegistrationGuest::class);
    }

    public function sessions(): BelongsToMany
    {
        return $this->belongsToMany(ConferenceSession::class, 'registration_sessions')
            ->withPivot('price_at_booking')
            ->withTimestamps();
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    public function downloadLogs(): HasMany
    {
        return $this->hasMany(RegistrationDownloadLog::class)->latest('downloaded_at');
    }

    /**
     * Recalculate total amount from base fee, guests, and selected sessions.
     */
    public function recalculateTotal(): void
    {
        $guestsTotal = (float) $this->guests()->sum('fee');
        $sessionsTotal = (float) $this->sessions()->sum('registration_sessions.price_at_booking');

        $this->update([
            'total_amount' => round((float) $this->base_fee + $guestsTotal + $sessionsTotal, 2),
        ]);
    }
}
