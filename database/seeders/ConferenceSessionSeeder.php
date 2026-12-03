<?php

namespace Database\Seeders;

use App\Models\ConferenceSession;
use Illuminate\Database\Seeder;

class ConferenceSessionSeeder extends Seeder
{
    /**
     * Seed default optional conference sessions.
     */
    public function run(): void
    {
        $sessions = [
            [
                'title' => 'Two Priorities, One Rotary Luncheon',
                'description' => 'Networking luncheon highlighting key Rotary global service priorities.',
                'starts_at' => '2027-06-30',
                'ends_at' => '2027-06-30',
                'price' => 95.00,
                'currency' => 'USD',
                'capacity' => 200,
                'is_sold_out' => true,
                'is_active' => true,
            ],
            [
                'title' => "The President's Luncheon",
                'description' => 'Official luncheon hosted by the Rotary International President.',
                'starts_at' => '2027-06-29',
                'ends_at' => '2027-06-29',
                'price' => 95.00,
                'currency' => 'USD',
                'capacity' => 250,
                'is_sold_out' => false,
                'is_active' => true,
            ],
            [
                'title' => 'Rotary Alumni Reunion',
                'description' => 'Evening gathering for Rotary Peace Fellows, Scholars, and Alumni.',
                'starts_at' => '2027-06-26',
                'ends_at' => '2027-06-26',
                'price' => 60.00,
                'currency' => 'USD',
                'capacity' => 180,
                'is_sold_out' => false,
                'is_active' => true,
            ],
            [
                'title' => 'Programs for Young Leaders Preconvention',
                'description' => 'Full-day preconvention workshop for Rotaract, Interact, and youth leaders.',
                'starts_at' => '2027-06-26',
                'ends_at' => '2027-06-26',
                'price' => 90.00,
                'currency' => 'USD',
                'capacity' => 300,
                'is_sold_out' => false,
                'is_active' => true,
            ],
        ];

        foreach ($sessions as $session) {
            ConferenceSession::updateOrCreate(
                ['title' => $session['title']],
                $session
            );
        }
    }
}
