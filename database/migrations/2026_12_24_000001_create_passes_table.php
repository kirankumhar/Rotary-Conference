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
        Schema::create('passes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('registration_id')->constrained()->cascadeOnDelete();
            $table->foreignId('registration_guest_id')->nullable()->constrained('registration_guests')->nullOnDelete();
            $table->string('pass_number', 60)->unique();
            $table->string('pass_token', 80)->unique();
            $table->string('pass_type', 40)->default('delegate');
            $table->string('holder_name');
            $table->string('category_label', 120)->nullable();
            $table->string('club_name', 180)->nullable();
            $table->string('dietary_restriction', 100)->nullable();
            $table->string('status', 20)->default('active')->index();
            $table->timestamp('issued_at')->nullable();
            $table->timestamp('revoked_at')->nullable();
            $table->timestamps();

            $table->index(['registration_id', 'registration_guest_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('passes');
    }
};
