<?php

namespace Database\Seeders;

use App\Models\Country;
use Illuminate\Database\Seeder;

class CountrySeeder extends Seeder
{
    /**
     * Seed the countries table.
     */
    public function run(): void
    {
        $countries = [
            ['name' => 'India', 'iso_code' => 'IN', 'dial_code' => '+91', 'currency' => 'INR', 'sort_order' => 1],
            ['name' => 'United States', 'iso_code' => 'US', 'dial_code' => '+1', 'currency' => 'USD', 'sort_order' => 2],
            ['name' => 'United Kingdom', 'iso_code' => 'GB', 'dial_code' => '+44', 'currency' => 'GBP', 'sort_order' => 3],
            ['name' => 'Australia', 'iso_code' => 'AU', 'dial_code' => '+61', 'currency' => 'AUD', 'sort_order' => 4],
            ['name' => 'Canada', 'iso_code' => 'CA', 'dial_code' => '+1', 'currency' => 'CAD', 'sort_order' => 5],
            ['name' => 'Singapore', 'iso_code' => 'SG', 'dial_code' => '+65', 'currency' => 'SGD', 'sort_order' => 6],
            ['name' => 'United Arab Emirates', 'iso_code' => 'AE', 'dial_code' => '+971', 'currency' => 'AED', 'sort_order' => 7],
            ['name' => 'Bangladesh', 'iso_code' => 'BD', 'dial_code' => '+880', 'currency' => 'BDT', 'sort_order' => 10],
            ['name' => 'Brazil', 'iso_code' => 'BR', 'dial_code' => '+55', 'currency' => 'BRL', 'sort_order' => 10],
            ['name' => 'France', 'iso_code' => 'FR', 'dial_code' => '+33', 'currency' => 'EUR', 'sort_order' => 10],
            ['name' => 'Germany', 'iso_code' => 'DE', 'dial_code' => '+49', 'currency' => 'EUR', 'sort_order' => 10],
            ['name' => 'Indonesia', 'iso_code' => 'ID', 'dial_code' => '+62', 'currency' => 'IDR', 'sort_order' => 10],
            ['name' => 'Italy', 'iso_code' => 'IT', 'dial_code' => '+39', 'currency' => 'EUR', 'sort_order' => 10],
            ['name' => 'Japan', 'iso_code' => 'JP', 'dial_code' => '+81', 'currency' => 'JPY', 'sort_order' => 10],
            ['name' => 'Kenya', 'iso_code' => 'KE', 'dial_code' => '+254', 'currency' => 'KES', 'sort_order' => 10],
            ['name' => 'Malaysia', 'iso_code' => 'MY', 'dial_code' => '+60', 'currency' => 'MYR', 'sort_order' => 10],
            ['name' => 'Mexico', 'iso_code' => 'MX', 'dial_code' => '+52', 'currency' => 'MXN', 'sort_order' => 10],
            ['name' => 'Nepal', 'iso_code' => 'NP', 'dial_code' => '+977', 'currency' => 'NPR', 'sort_order' => 10],
            ['name' => 'Netherlands', 'iso_code' => 'NL', 'dial_code' => '+31', 'currency' => 'EUR', 'sort_order' => 10],
            ['name' => 'New Zealand', 'iso_code' => 'NZ', 'dial_code' => '+64', 'currency' => 'NZD', 'sort_order' => 10],
            ['name' => 'Nigeria', 'iso_code' => 'NG', 'dial_code' => '+234', 'currency' => 'NGN', 'sort_order' => 10],
            ['name' => 'Philippines', 'iso_code' => 'PH', 'dial_code' => '+63', 'currency' => 'PHP', 'sort_order' => 10],
            ['name' => 'Saudi Arabia', 'iso_code' => 'SA', 'dial_code' => '+966', 'currency' => 'SAR', 'sort_order' => 10],
            ['name' => 'South Africa', 'iso_code' => 'ZA', 'dial_code' => '+27', 'currency' => 'ZAR', 'sort_order' => 10],
            ['name' => 'South Korea', 'iso_code' => 'KR', 'dial_code' => '+82', 'currency' => 'KRW', 'sort_order' => 10],
            ['name' => 'Spain', 'iso_code' => 'ES', 'dial_code' => '+34', 'currency' => 'EUR', 'sort_order' => 10],
            ['name' => 'Sri Lanka', 'iso_code' => 'LK', 'dial_code' => '+94', 'currency' => 'LKR', 'sort_order' => 10],
            ['name' => 'Switzerland', 'iso_code' => 'CH', 'dial_code' => '+41', 'currency' => 'CHF', 'sort_order' => 10],
            ['name' => 'Thailand', 'iso_code' => 'TH', 'dial_code' => '+66', 'currency' => 'THB', 'sort_order' => 10],
            ['name' => 'Other', 'iso_code' => 'OTH', 'dial_code' => '+', 'currency' => 'USD', 'sort_order' => 999],
        ];

        foreach ($countries as $country) {
            Country::updateOrCreate(
                ['iso_code' => $country['iso_code']],
                [...$country, 'is_active' => true]
            );
        }
    }
}
