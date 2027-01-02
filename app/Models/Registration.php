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
        'participant_type',
        'registration_code',
        'current_step',
        'address_line',
        'city',
        'state',
        'postal_code',
        'country',
        'call_name',
        'club',
        'designation_2027_28',
        'phone',
        'whatsapp',
        'alternate_contact',
        'emergency_contact_name',
        'emergency_contact_phone',
        'classification',
        'dietary_restriction',
        'first_district_conference',
        'special_needs',
        'volunteer_sergeant_at_arms',
        'opt_out_personal_info_sharing',
        'accepted_policies_at',
        'currency',
        'base_fee',
        'pricing_phase',
        'registration_type',
        'registration_charge',
        'discount_code_id',
        'discount_code',
        'discount_amount',
        'hotel_option',
        'hotel_rooms',
        'hotel_amount',
        'hotel_booking_requested',
        'hotel_booking_notes',
        'total_amount',
        'payment_option',
        'payment_status',
        'status',
        'entry_source',
        'created_by_user_id',
        'approved_by_admin_id',
        'approved_at',
        'rejection_reason',
        'offline_remarks',
        'confirmed_at',
        'final_submitted_at',
    ];

    protected function casts(): array
    {
        return [
            'volunteer_sergeant_at_arms' => 'boolean',
            'opt_out_personal_info_sharing' => 'boolean',
            'first_district_conference' => 'boolean',
            'hotel_booking_requested' => 'boolean',
            'accepted_policies_at' => 'datetime',
            'approved_at' => 'datetime',
            'confirmed_at' => 'datetime',
            'final_submitted_at' => 'datetime',
            'base_fee' => 'decimal:2',
            'registration_charge' => 'decimal:2',
            'discount_amount' => 'decimal:2',
            'hotel_amount' => 'decimal:2',
            'total_amount' => 'decimal:2',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by_user_id');
    }

    public function approvedBy(): BelongsTo
    {
        return $this->belongsTo(AdminUser::class, 'approved_by_admin_id');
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

    public function passes(): HasMany
    {
        return $this->hasMany(Pass::class);
    }

    public function discountCode(): BelongsTo
    {
        return $this->belongsTo(DiscountCode::class);
    }

    /**
     * Recalculate total amount from Cloud 9 registration charges, hotel, or legacy fees.
     */
    public function recalculateTotal(): void
    {
        if ($this->registration_type !== null) {
            $total = max(
                0.0,
                (float) $this->registration_charge + (float) $this->hotel_amount - (float) $this->discount_amount
            );
            $this->update([
                'total_amount' => round($total, 2),
            ]);

            return;
        }

        $guestsTotal = (float) $this->guests()->sum('fee');
        $sessionsTotal = (float) $this->sessions()->sum('registration_sessions.price_at_booking');

        $this->update([
            'total_amount' => round(
                max(0.0, (float) $this->base_fee + $guestsTotal + $sessionsTotal - (float) $this->discount_amount),
                2
            ),
        ]);
    }
}
