<?php

namespace Tests\Feature;

use App\Models\Hotel;
use App\Models\HotelImage;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class HotelApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_returns_only_active_hotels_ordered_by_sort_order(): void
    {
        $second = Hotel::create([
            'key' => 'hotel_second',
            'name' => 'Second Hotel',
            'distance' => '2 km',
            'description' => 'Second description',
            'per_night_label' => 'INR 5,000 / night',
            'total_per_room' => 15000,
            'total_rooms' => 20,
            'sort_order' => 2,
            'is_active' => true,
        ]);

        $first = Hotel::create([
            'key' => 'hotel_first',
            'name' => 'First Hotel',
            'distance' => '500 m',
            'description' => 'First description',
            'per_night_label' => 'INR 8,000 / night',
            'total_per_room' => 24000,
            'total_rooms' => 10,
            'sort_order' => 1,
            'is_active' => true,
        ]);

        HotelImage::create([
            'hotel_id' => $first->id,
            'image_path' => 'hotels/gallery/sample.jpg',
            'sort_order' => 1,
        ]);

        Hotel::create([
            'key' => 'hotel_inactive',
            'name' => 'Inactive Hotel',
            'per_night_label' => 'INR 3,000 / night',
            'total_per_room' => 9000,
            'sort_order' => 0,
            'is_active' => false,
        ]);

        $response = $this->getJson('/api/hotels');

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('count', 2)
            ->assertJsonPath('data.0.key', $first->key)
            ->assertJsonPath('data.0.available_rooms', 10)
            ->assertJsonCount(1, 'data.0.gallery')
            ->assertJsonPath('data.1.key', $second->key);
    }

    public function test_it_returns_single_active_hotel_by_key(): void
    {
        Hotel::create([
            'key' => 'grand_rotary',
            'name' => 'Grand Rotary',
            'distance' => '1 km',
            'per_night_label' => 'INR 6,000 / night',
            'total_per_room' => 18000,
            'total_rooms' => 30,
            'sort_order' => 1,
            'is_active' => true,
        ]);

        $this->getJson('/api/hotels/grand_rotary')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.name', 'Grand Rotary')
            ->assertJsonPath('data.total_per_room', 18000)
            ->assertJsonPath('data.available_rooms', 30);
    }

    public function test_it_returns_404_for_missing_or_inactive_hotel(): void
    {
        Hotel::create([
            'key' => 'hidden_hotel',
            'name' => 'Hidden Hotel',
            'per_night_label' => 'INR 4,000 / night',
            'total_per_room' => 12000,
            'sort_order' => 1,
            'is_active' => false,
        ]);

        $this->getJson('/api/hotels/hidden_hotel')
            ->assertNotFound()
            ->assertJsonPath('success', false);

        $this->getJson('/api/hotels/does_not_exist')
            ->assertNotFound()
            ->assertJsonPath('success', false);
    }
}
