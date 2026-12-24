<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('pass_scan_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pass_id')->nullable()->constrained('passes')->nullOnDelete();
            $table->foreignId('scanned_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('raw_token', 120)->nullable();
            $table->string('checkpoint', 60)->default('main_gate')->index();
            $table->string('result', 20)->index(); // allowed, duplicate, invalid, revoked
            $table->string('notes')->nullable();
            $table->timestamp('scanned_at');
            $table->timestamps();

            $table->index(['pass_id', 'checkpoint', 'result']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pass_scan_logs');
    }
};
