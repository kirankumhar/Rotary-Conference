<?php

namespace Database\Seeders;

use App\Models\AdminUser;
use Illuminate\Database\Seeder;

class AdminUserSeeder extends Seeder
{
    /**
     * Seed the default admin user.
     */
    public function run(): void
    {
        AdminUser::firstOrCreate(
            ['email' => 'admin@rotaryconference.com'],
            [
                'name' => 'Conference Admin',
                'password' => 'password',
                'email_verified_at' => now(),
            ]
        );
    }
}
