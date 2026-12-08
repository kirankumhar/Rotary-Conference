<?php

namespace Database\Seeders;

use App\Models\AdminUser;
use Illuminate\Database\Seeder;

class AdminUserSeeder extends Seeder
{
    /**
     * Seed the default Admin, Sub Admin, Club, and Delegate users.
     */
    public function run(): void
    {
        AdminUser::updateOrCreate(
            ['email' => 'admin@rotaryconference.com'],
            [
                'name' => 'Conference Admin',
                'role' => AdminUser::ROLE_ADMIN,
                'password' => 'password',
                'email_verified_at' => now(),
            ]
        );

        AdminUser::updateOrCreate(
            ['email' => 'subadmin@rotaryconference.com'],
            [
                'name' => 'Conference Sub Admin',
                'role' => AdminUser::ROLE_SUB_ADMIN,
                'password' => 'password',
                'email_verified_at' => now(),
            ]
        );
    }
}
