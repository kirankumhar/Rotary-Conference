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
        Schema::table('admin_users', function (Blueprint $table) {
            $table->string('role', 30)->default('admin')->after('email');
        });

        Schema::table('users', function (Blueprint $table) {
            $table->string('role', 30)->default('delegate')->after('email');
            $table->string('club_name', 150)->nullable()->after('role');
            $table->string('club_id', 60)->nullable()->after('club_name');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('admin_users', function (Blueprint $table) {
            $table->dropColumn('role');
        });

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['role', 'club_name', 'club_id']);
        });
    }
};
