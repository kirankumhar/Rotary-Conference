<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Hotel;
use App\Models\Registration;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class HotelController extends Controller
{
    /**
     * Display the conference hotels management page.
     */
    public function index(): Response
    {
        $hotels = Hotel::orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(function (Hotel $hotel) {
                $bookedRooms = (int) Registration::where('hotel_option', $hotel->key)
                    ->sum('hotel_rooms');

                return [
                    'id' => $hotel->id,
                    'key' => $hotel->key,
                    'name' => $hotel->name,
                    'distance' => $hotel->distance,
                    'per_night_label' => $hotel->per_night_label,
                    'total_per_room' => (float) $hotel->total_per_room,
                    'total_rooms' => $hotel->total_rooms,
                    'booked_rooms' => $bookedRooms,
                    'sort_order' => $hotel->sort_order,
                    'is_active' => $hotel->is_active,
                ];
            });

        return Inertia::render('Admin/Hotels/Index', [
            'hotels' => $hotels,
            'status' => session('status'),
        ]);
    }

    /**
     * Store a new hotel option.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'distance' => ['nullable', 'string', 'max:60'],
            'per_night_label' => ['required', 'string', 'max:120'],
            'total_per_room' => ['required', 'numeric', 'min:0', 'max:9999999.99'],
            'total_rooms' => ['nullable', 'integer', 'min:1', 'max:100000'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'is_active' => ['boolean'],
        ]);

        $baseKey = Str::slug($validated['name'], '_');
        $baseKey = substr($baseKey ?: 'hotel', 0, 50);
        $key = $baseKey;
        $counter = 1;

        while (Hotel::where('key', $key)->exists()) {
            $key = substr($baseKey, 0, 45).'_'.$counter;
            $counter++;
        }

        Hotel::create([
            'key' => $key,
            'name' => $validated['name'],
            'distance' => $validated['distance'] ?? null,
            'per_night_label' => $validated['per_night_label'],
            'total_per_room' => round((float) $validated['total_per_room'], 2),
            'total_rooms' => $validated['total_rooms'] ?? null,
            'sort_order' => (int) ($validated['sort_order'] ?? (Hotel::max('sort_order') + 1)),
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ]);

        return redirect()
            ->route('admin.hotels.index')
            ->with('status', 'Hotel added successfully.');
    }

    /**
     * Update an existing hotel option.
     */
    public function update(Request $request, Hotel $hotel): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'distance' => ['nullable', 'string', 'max:60'],
            'per_night_label' => ['required', 'string', 'max:120'],
            'total_per_room' => ['required', 'numeric', 'min:0', 'max:9999999.99'],
            'total_rooms' => ['nullable', 'integer', 'min:1', 'max:100000'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'is_active' => ['boolean'],
        ]);

        $hotel->update([
            'name' => $validated['name'],
            'distance' => $validated['distance'] ?? null,
            'per_night_label' => $validated['per_night_label'],
            'total_per_room' => round((float) $validated['total_per_room'], 2),
            'total_rooms' => $validated['total_rooms'] ?? null,
            'sort_order' => (int) ($validated['sort_order'] ?? $hotel->sort_order),
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ]);

        return redirect()
            ->route('admin.hotels.index')
            ->with('status', 'Hotel updated successfully.');
    }

    /**
     * Delete a hotel option if no registrations reference it.
     */
    public function destroy(Hotel $hotel): RedirectResponse
    {
        $inUse = Registration::where('hotel_option', $hotel->key)->exists();

        if ($inUse) {
            $hotel->update(['is_active' => false]);

            return redirect()
                ->route('admin.hotels.index')
                ->with('status', 'Hotel has existing bookings, so it was marked inactive instead of deleted.');
        }

        $hotel->delete();

        return redirect()
            ->route('admin.hotels.index')
            ->with('status', 'Hotel deleted successfully.');
    }
}
