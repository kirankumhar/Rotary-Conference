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
        Schema::create('registrations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained()->cascadeOnDelete();
            $table->string('registration_code', 40)->unique()->nullable();
            $table->unsignedTinyInteger('current_step')->default(1);

            // Step 1: Personal Info
            $table->string('address_line')->nullable();
            $table->string('city', 100)->nullable();
            $table->string('state', 100)->nullable();
            $table->string('postal_code', 30)->nullable();
            $table->string('country', 100)->nullable();
            $table->string('call_name', 120)->nullable();
            $table->string('phone', 30)->nullable();
            $table->string('emergency_contact_name', 150)->nullable();
            $table->string('emergency_contact_phone', 30)->nullable();
            $table->string('classification', 150)->nullable();
            $table->string('dietary_restriction', 100)->nullable();
            $table->text('special_needs')->nullable();
            $table->boolean('volunteer_sergeant_at_arms')->default(false);
            $table->boolean('opt_out_personal_info_sharing')->default(false);

            // Step 4: Policy Acceptance
            $table->timestamp('accepted_policies_at')->nullable();

            // Step 5 & 6: Pricing, Payment & Status
            $table->string('currency', 10)->default('USD');
            $table->decimal('base_fee', 10, 2)->default(795.00);
            $table->decimal('total_amount', 10, 2)->default(795.00);
            $table->string('payment_option', 20)->nullable();
            $table->string('payment_status', 20)->default('unpaid');
            $table->string('status', 20)->default('draft')->index();
            $table->timestamp('confirmed_at')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('registrations');
    }
};
