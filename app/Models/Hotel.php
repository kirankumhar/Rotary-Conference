<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Hotel extends Model
{
    use HasFactory;

    protected $fillable = [
        'key',
        'name',
        'distance',
        'per_night_label',
        'total_per_room',
        'total_rooms',
        'sort_order',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'total_per_room' => 'decimal:2',
            'total_rooms' => 'integer',
            'sort_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }
}
