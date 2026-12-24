<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PassScanLog extends Model
{
    use HasFactory;

    public const RESULT_ALLOWED = 'allowed';
    public const RESULT_DUPLICATE = 'duplicate';
    public const RESULT_INVALID = 'invalid';
    public const RESULT_REVOKED = 'revoked';

    protected $fillable = [
        'pass_id',
        'scanned_by',
        'raw_token',
        'checkpoint',
        'result',
        'notes',
        'scanned_at',
    ];

    protected function casts(): array
    {
        return [
            'scanned_at' => 'datetime',
        ];
    }

    public function pass(): BelongsTo
    {
        return $this->belongsTo(Pass::class);
    }

    public function scanner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'scanned_by');
    }
}
