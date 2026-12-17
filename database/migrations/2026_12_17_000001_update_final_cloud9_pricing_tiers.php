<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        if (! Schema::hasTable('registration_pricing_tiers')) {
            return;
        }

        $finalRates = [
            'rotarian' => [12000, 13000, 15000, 16000],
            'rotarian_spouse' => [19500, 21000, 25000, 27000],
            'child_5_12' => [9000, 10000, 10000, 10000],
            'child_up_to_5' => [0, 0, 0, 0],
            'rotaractor' => [10000, 11000, 11000, 11000],
            'non_rotarian_guest' => [16000, 17000, 19000, 20000],
        ];

        $now = now();
        foreach ($finalRates as $key => [$goa, $early, $regular, $last]) {
            DB::table('registration_pricing_tiers')
                ->where('key', $key)
                ->update([
                    'goa_launch_price' => $goa,
                    'early_bird_price' => $early,
                    'regular_price' => $regular,
                    'last_call_price' => $last,
                    'updated_at' => $now,
                ]);
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Finalized rates; no automatic rollback.
    }
};
