<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('hotels', function (Blueprint $table) {
            $table->id();
            $table->string('key', 60)->unique();
            $table->string('name');
            $table->string('distance', 60)->nullable();
            $table->string('per_night_label', 120);
            $table->decimal('total_per_room', 10, 2);
            $table->unsignedInteger('total_rooms')->nullable();
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        $now = now();
        DB::table('hotels')->insert([
            [
                'key' => 'royal_orchid',
                'name' => 'Hotel Royal Orchid, Durgapura',
                'distance' => '8 km',
                'per_night_label' => 'Rs 9,500 + 18% GST',
                'total_per_room' => 22420.00,
                'total_rooms' => null,
                'sort_order' => 1,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'key' => 'leisure_inn',
                'name' => 'Hotel Leisure Inn, Grand Chanakya, MI Road',
                'distance' => '1.2 km',
                'per_night_label' => 'Rs 6,500 + 5% GST',
                'total_per_room' => 13650.00,
                'total_rooms' => null,
                'sort_order' => 2,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'key' => 'lords_plaza',
                'name' => 'Hotel Lords Plaza',
                'distance' => '1.3 km',
                'per_night_label' => 'Rs 6,000 + 5% GST',
                'total_per_room' => 12600.00,
                'total_rooms' => null,
                'sort_order' => 3,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'key' => 'polo_inn',
                'name' => 'Hotel Polo Inn & Suite',
                'distance' => '0.9 km',
                'per_night_label' => 'Rs 5,000 + 5% GST',
                'total_per_room' => 10500.00,
                'total_rooms' => null,
                'sort_order' => 4,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
        ]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('hotels');
    }
};
