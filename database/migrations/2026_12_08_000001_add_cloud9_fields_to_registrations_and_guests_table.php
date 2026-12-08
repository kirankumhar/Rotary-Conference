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
            $table->string('club', 150)->nullable()->after('call_name');
            $table->string('designation_2027_28', 150)->nullable()->after('club');
            $table->string('whatsapp', 30)->nullable()->after('phone');
            $table->string('alternate_contact', 30)->nullable()->after('whatsapp');
            $table->boolean('first_district_conference')->nullable()->after('dietary_restriction');

            $table->string('pricing_phase', 30)->nullable()->after('base_fee');
            $table->string('registration_type', 40)->nullable()->after('pricing_phase');
            $table->decimal('registration_charge', 10, 2)->default(0)->after('registration_type');

            $table->string('hotel_option', 60)->nullable()->after('registration_charge');
            $table->unsignedSmallInteger('hotel_rooms')->default(0)->after('hotel_option');
            $table->decimal('hotel_amount', 10, 2)->default(0)->after('hotel_rooms');
        });

        Schema::table('registration_guests', function (Blueprint $table) {
            $table->string('guest_type', 20)->default('spouse')->after('registration_id');
            $table->string('club', 150)->nullable()->after('call_name');
            $table->string('designation_2027_28', 150)->nullable()->after('club');
            $table->string('whatsapp', 30)->nullable()->after('designation_2027_28');
            $table->string('alternate_contact', 30)->nullable()->after('whatsapp');
            $table->boolean('is_rotarian')->default(false)->after('alternate_contact');
            $table->date('date_of_birth')->nullable()->after('is_rotarian');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('registrations', function (Blueprint $table) {
            $table->dropColumn([
                'club',
                'designation_2027_28',
                'whatsapp',
                'alternate_contact',
                'first_district_conference',
                'pricing_phase',
                'registration_type',
                'registration_charge',
                'hotel_option',
                'hotel_rooms',
                'hotel_amount',
            ]);
        });

        Schema::table('registration_guests', function (Blueprint $table) {
            $table->dropColumn([
                'guest_type',
                'club',
                'designation_2027_28',
                'whatsapp',
                'alternate_contact',
                'is_rotarian',
                'date_of_birth',
            ]);
        });
    }
};
