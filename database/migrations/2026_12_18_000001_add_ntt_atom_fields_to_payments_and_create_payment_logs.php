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
        Schema::table('payments', function (Blueprint $table) {
            $table->string('merchant_txn_id', 100)->nullable()->unique()->after('registration_id');
            $table->string('atom_token_id', 150)->nullable()->after('merchant_txn_id');
            $table->string('gateway_txn_id', 150)->nullable()->after('atom_token_id');
            $table->string('gateway_name', 30)->default('NTT_ATOM')->after('gateway_txn_id');
            $table->string('payment_mode', 30)->nullable()->after('method');
            $table->string('gateway_response_code', 50)->nullable()->after('gateway_reference');
            $table->text('gateway_response_message')->nullable()->after('gateway_response_code');
            $table->timestamp('initiated_at')->nullable()->after('status');
            $table->timestamp('verified_at')->nullable()->after('paid_at');
        });

        Schema::create('payment_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('payment_id')->constrained('payments')->cascadeOnDelete();
            $table->string('event_type', 50);
            $table->longText('request_payload')->nullable();
            $table->longText('response_payload')->nullable();
            $table->smallInteger('http_status')->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->boolean('processed')->default(false);
            $table->text('error_message')->nullable();
            $table->timestamps();

            $table->index(['payment_id', 'event_type']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('payment_logs');

        Schema::table('payments', function (Blueprint $table) {
            $table->dropColumn([
                'merchant_txn_id',
                'atom_token_id',
                'gateway_txn_id',
                'gateway_name',
                'payment_mode',
                'gateway_response_code',
                'gateway_response_message',
                'initiated_at',
                'verified_at',
            ]);
        });
    }
};
