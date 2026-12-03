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
        Schema::create('registration_guests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('registration_id')->constrained()->cascadeOnDelete();
            $table->string('full_name');
            $table->string('call_name', 120)->nullable();
            $table->string('email')->nullable();
            $table->string('relationship', 80)->nullable();
            $table->boolean('is_adult')->default(true);
            $table->string('dietary_restriction', 100)->nullable();
            $table->text('special_needs')->nullable();
            $table->decimal('fee', 10, 2)->default(150.00);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('registration_guests');
    }
};
