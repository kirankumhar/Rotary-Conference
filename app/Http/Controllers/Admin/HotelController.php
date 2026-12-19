<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Hotel;
use App\Models\Registration;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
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
        $hotels = Hotel::withCount('images')
            ->orderBy('sort_order')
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
                    'description' => $hotel->description,
                    'image_url' => $hotel->image_url,
                    'gallery_count' => (int) $hotel->images_count,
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
     * Show the create hotel page.
     */
    public function create(): Response
    {
        return Inertia::render('Admin/Hotels/Create', [
            'nextSortOrder' => (int) (Hotel::max('sort_order') + 1),
        ]);
    }

    /**
     * Show the edit hotel page.
     */
    public function edit(Hotel $hotel): Response
    {
        $hotel->load('images');
        $bookedRooms = (int) Registration::where('hotel_option', $hotel->key)
            ->sum('hotel_rooms');

        return Inertia::render('Admin/Hotels/Edit', [
            'hotel' => [
                'id' => $hotel->id,
                'key' => $hotel->key,
                'name' => $hotel->name,
                'distance' => $hotel->distance,
                'description' => $hotel->description,
                'image_url' => $hotel->image_url,
                'gallery' => $hotel->images->map(fn ($img) => [
                    'id' => $img->id,
                    'image_url' => $img->image_url,
                ])->values(),
                'per_night_label' => $hotel->per_night_label,
                'total_per_room' => (float) $hotel->total_per_room,
                'total_rooms' => $hotel->total_rooms,
                'booked_rooms' => $bookedRooms,
                'sort_order' => $hotel->sort_order,
                'is_active' => $hotel->is_active,
            ],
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
            'description' => ['nullable', 'string', 'max:2000'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'gallery' => ['nullable', 'array', 'max:20'],
            'gallery.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'per_night_label' => ['required', 'string', 'max:120'],
            'total_per_room' => ['required', 'numeric', 'min:0', 'max:9999999.99'],
            'total_rooms' => ['nullable', 'integer', 'min:1', 'max:100000'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'is_active' => ['boolean'],
        ]);

        $imagePath = $request->hasFile('image')
            ? $request->file('image')->store('hotels', 'public')
            : null;

        $baseKey = Str::slug($validated['name'], '_');
        $baseKey = substr($baseKey ?: 'hotel', 0, 50);
        $key = $baseKey;
        $counter = 1;

        while (Hotel::where('key', $key)->exists()) {
            $key = substr($baseKey, 0, 45).'_'.$counter;
            $counter++;
        }

        $hotel = Hotel::create([
            'key' => $key,
            'name' => $validated['name'],
            'distance' => $validated['distance'] ?? null,
            'image_path' => $imagePath,
            'description' => $validated['description'] ?? null,
            'per_night_label' => $validated['per_night_label'],
            'total_per_room' => round((float) $validated['total_per_room'], 2),
            'total_rooms' => $validated['total_rooms'] ?? null,
            'sort_order' => (int) ($validated['sort_order'] ?? (Hotel::max('sort_order') + 1)),
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ]);

        if ($request->hasFile('gallery')) {
            foreach (array_values($request->file('gallery')) as $index => $file) {
                $hotel->images()->create([
                    'image_path' => $file->store('hotels/gallery', 'public'),
                    'sort_order' => $index + 1,
                ]);
            }
        }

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
            'description' => ['nullable', 'string', 'max:2000'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'remove_image' => ['nullable', 'boolean'],
            'gallery' => ['nullable', 'array', 'max:20'],
            'gallery.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'remove_gallery_ids' => ['nullable', 'array'],
            'remove_gallery_ids.*' => ['integer'],
            'per_night_label' => ['required', 'string', 'max:120'],
            'total_per_room' => ['required', 'numeric', 'min:0', 'max:9999999.99'],
            'total_rooms' => ['nullable', 'integer', 'min:1', 'max:100000'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'is_active' => ['boolean'],
        ]);

        $imagePath = $hotel->image_path;
        if ($request->boolean('remove_image') && $imagePath) {
            Storage::disk('public')->delete($imagePath);
            $imagePath = null;
        }
        if ($request->hasFile('image')) {
            if ($imagePath) {
                Storage::disk('public')->delete($imagePath);
            }
            $imagePath = $request->file('image')->store('hotels', 'public');
        }

        $hotel->update([
            'name' => $validated['name'],
            'distance' => $validated['distance'] ?? null,
            'image_path' => $imagePath,
            'description' => $validated['description'] ?? null,
            'per_night_label' => $validated['per_night_label'],
            'total_per_room' => round((float) $validated['total_per_room'], 2),
            'total_rooms' => $validated['total_rooms'] ?? null,
            'sort_order' => (int) ($validated['sort_order'] ?? $hotel->sort_order),
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ]);

        if (! empty($validated['remove_gallery_ids'])) {
            $toRemove = $hotel->images()
                ->whereIn('id', $validated['remove_gallery_ids'])
                ->get();
            foreach ($toRemove as $img) {
                Storage::disk('public')->delete($img->image_path);
                $img->delete();
            }
        }

        if ($request->hasFile('gallery')) {
            $nextOrder = (int) ($hotel->images()->max('sort_order') ?? 0);
            foreach (array_values($request->file('gallery')) as $index => $file) {
                $hotel->images()->create([
                    'image_path' => $file->store('hotels/gallery', 'public'),
                    'sort_order' => $nextOrder + $index + 1,
                ]);
            }
        }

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

        if ($hotel->image_path) {
            Storage::disk('public')->delete($hotel->image_path);
        }

        foreach ($hotel->images as $img) {
            Storage::disk('public')->delete($img->image_path);
        }

        $hotel->delete();

        return redirect()
            ->route('admin.hotels.index')
            ->with('status', 'Hotel deleted successfully.');
    }
}
