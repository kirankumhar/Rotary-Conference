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
        Schema::create('registration_pricing_tiers', function (Blueprint $table) {
            $table->id();
            $table->string('key', 60)->unique();
            $table->string('label', 120);
            $table->decimal('goa_launch_price', 10, 2)->default(0);
            $table->decimal('early_bird_price', 10, 2)->default(0);
            $table->decimal('regular_price', 10, 2)->default(0);
            $table->decimal('last_call_price', 10, 2)->default(0);
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        $now = now();
        $rows = [];
        foreach (config('cloud9.registration_types', []) as $index => $type) {
            $prices = $type['prices'] ?? [];
            $rows[] = [
                'key' => $type['key'],
                'label' => $type['label'],
                'goa_launch_price' => (float) ($prices['goa_launch'] ?? 0),
                'early_bird_price' => (float) ($prices['early_bird'] ?? 0),
                'regular_price' => (float) ($prices['regular'] ?? 0),
                'last_call_price' => (float) ($prices['last_call'] ?? 0),
                'sort_order' => $index + 1,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ];
        }

        if ($rows !== []) {
            DB::table('registration_pricing_tiers')->insert($rows);
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('registration_pricing_tiers');
    }
};
