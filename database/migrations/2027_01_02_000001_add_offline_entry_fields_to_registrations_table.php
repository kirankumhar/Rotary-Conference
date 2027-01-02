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
        Schema::table('registrations', function (Blueprint $table) {
            $table->string('entry_source', 20)->default('online')->index()->after('status');
            $table->foreignId('created_by_user_id')->nullable()->after('entry_source')->constrained('users')->nullOnDelete();
            $table->foreignId('approved_by_admin_id')->nullable()->after('created_by_user_id')->constrained('admin_users')->nullOnDelete();
            $table->timestamp('approved_at')->nullable()->after('approved_by_admin_id');
            $table->text('rejection_reason')->nullable()->after('approved_at');
            $table->text('offline_remarks')->nullable()->after('rejection_reason');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('registrations', function (Blueprint $table) {
            $table->dropConstrainedForeignId('approved_by_admin_id');
            $table->dropConstrainedForeignId('created_by_user_id');
            $table->dropColumn([
                'entry_source',
                'approved_at',
                'rejection_reason',
                'offline_remarks',
            ]);
        });
    }
};
