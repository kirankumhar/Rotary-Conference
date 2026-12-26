<?php

namespace App\Http\Middleware;

use App\Models\Country;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'auth' => [
                'user' => $request->user(),
                'admin' => $request->user('admin'),
                'password_change_required' => fn () => $request->user('web')
                    ? $request->user('web')->needsPasswordChange()
                    : false,
            ],
            'flash' => [
                'status' => fn () => $request->session()->get('status'),
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'warning' => fn () => $request->session()->get('warning'),
                'info' => fn () => $request->session()->get('info'),
            ],
            'countries' => fn () => Schema::hasTable('countries')
                ? Country::active()->get(['id', 'name', 'iso_code', 'dial_code', 'currency'])
                : [],
            'features' => [
                'id_card_enabled' => (bool) config('conference.id_card_enabled', false),
                'hotel_booking_enabled' => (bool) config('conference.hotel_booking_enabled', false),
            ],
        ];
    }
}
