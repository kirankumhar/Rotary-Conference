<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable, SoftDeletes;

    public const ROLE_DELEGATE = 'delegate';
    public const ROLE_CLUB = 'club';
    public const ROLE_SCANNER = 'scanner';
    public const ROLE_OFFLINE_ENTRY = 'offline_entry';

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'country',
        'phone',
        'profile_photo_path',
        'status',
        'email',
        'google_id',
        'role',
        'club_name',
        'club_id',
        'password',
        'password_changed_at',
    ];

    public function isClub(): bool
    {
        return $this->role === self::ROLE_CLUB;
    }

    public function isDelegate(): bool
    {
        return ($this->role ?? self::ROLE_DELEGATE) === self::ROLE_DELEGATE;
    }

    public function isScanner(): bool
    {
        return $this->role === self::ROLE_SCANNER;
    }

    public function isOfflineEntry(): bool
    {
        return $this->role === self::ROLE_OFFLINE_ENTRY;
    }

    /**
     * The accessors to append to the model's array form.
     *
     * @var list<string>
     */
    protected $appends = [
        'profile_photo_url',
    ];

    /**
     * Get the public URL for the user's profile photo.
     */
    protected function profilePhotoUrl(): Attribute
    {
        return Attribute::get(function (): ?string {
            if (! $this->profile_photo_path) {
                return null;
            }

            return Storage::disk('public')->url($this->profile_photo_path);
        });
    }

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password_changed_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    /**
     * Get the number of days since the user's password was last changed.
     */
    public function passwordDaysSinceChange(): int
    {
        $lastChanged = $this->password_changed_at ?? $this->created_at;

        if (! $lastChanged) {
            return (int) config('conference.password_expiry_days', 90);
        }

        return (int) max(0, $lastChanged->diffInDays(now()));
    }

    /**
     * Determine whether the user must change their password due to expiry.
     */
    public function needsPasswordChange(?int $days = null): bool
    {
        if ($this->google_id && ! $this->password_changed_at) {
            return false;
        }

        $expiryDays = $days ?? (int) config('conference.password_expiry_days', 90);

        if ($expiryDays <= 0) {
            return false;
        }

        return $this->passwordDaysSinceChange() >= $expiryDays;
    }

    /**
     * Get the user's conference registration.
     */
    public function registration(): HasOne
    {
        return $this->hasOne(Registration::class);
    }
}
