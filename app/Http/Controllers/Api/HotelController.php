<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Hotel;
use App\Models\Registration;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Collection;

class HotelController extends Controller
{
    /**
     * List all active conference hotels.
     */
    public function index(): JsonResponse
    {
        $hotels = Hotel::with('images')
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        $bookedByKey = $this->bookedRoomsByHotel($hotels->pluck('key'));

        $data = $hotels->map(fn (Hotel $hotel) => $this->formatHotel(
            $hotel,
            (int) ($bookedByKey[$hotel->key] ?? 0)
        ))->values();

        return response()->json([
            'success' => true,
            'count' => $data->count(),
            'data' => $data,
        ]);
    }

    /**
     * Get details for a single active hotel by key.
     */
    public function show(string $key): JsonResponse
    {
        $hotel = Hotel::with('images')
            ->where('key', $key)
            ->where('is_active', true)
            ->first();

        if (! $hotel) {
            return response()->json([
                'success' => false,
                'message' => 'Hotel not found.',
            ], 404);
        }

        $bookedRooms = (int) Registration::where('hotel_option', $hotel->key)
            ->sum('hotel_rooms');

        return response()->json([
            'success' => true,
            'data' => $this->formatHotel($hotel, $bookedRooms),
        ]);
    }

    /**
     * @param  Collection<int, string>  $keys
     * @return Collection<string, int|string>
     */
    private function bookedRoomsByHotel(Collection $keys): Collection
    {
        if ($keys->isEmpty()) {
            return collect();
        }

        return Registration::whereIn('hotel_option', $keys)
            ->selectRaw('hotel_option, SUM(hotel_rooms) as booked_rooms')
            ->groupBy('hotel_option')
            ->pluck('booked_rooms', 'hotel_option');
    }

    /**
     * @return array<string, mixed>
     */
    private function formatHotel(Hotel $hotel, int $bookedRooms): array
    {
        $availableRooms = $hotel->total_rooms !== null
            ? max(0, $hotel->total_rooms - $bookedRooms)
            : null;

        return [
            'id' => $hotel->id,
            'key' => $hotel->key,
            'name' => $hotel->name,
            'distance' => $hotel->distance,
            'description' => $hotel->description,
            'image_url' => $hotel->image_url,
            'gallery' => $hotel->images->map(fn ($img) => $img->image_url)->values()->all(),
            'per_night_label' => $hotel->per_night_label,
            'total_per_room' => (float) $hotel->total_per_room,
            'currency' => 'INR',
            'total_rooms' => $hotel->total_rooms,
            'booked_rooms' => $bookedRooms,
            'available_rooms' => $availableRooms,
            'sort_order' => $hotel->sort_order,
        ];
    }
}
