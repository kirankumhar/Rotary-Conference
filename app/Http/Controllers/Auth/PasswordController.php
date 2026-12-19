<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;

use Inertia\Inertia;
use Inertia\Response;

class PasswordController extends Controller
{
    /**
     * Display the dedicated password change / expiry reminder page.
     */
    public function edit(Request $request): Response
    {
        $user = $request->user();
        $expiryDays = (int) config('conference.password_expiry_days', 90);
        $daysSinceChange = $user->passwordDaysSinceChange();

        return Inertia::render('Auth/ChangePassword', [
            'passwordExpired' => $user->needsPasswordChange($expiryDays),
            'daysSinceChange' => $daysSinceChange,
            'expiryDays' => $expiryDays,
        ]);
    }

    /**
     * Update the user's password.
     */
    public function update(Request $request): RedirectResponse
    {
        $wasExpired = $request->user()->needsPasswordChange();

        $validated = $request->validate([
            'current_password' => ['required', 'current_password'],
            'password' => ['required', Password::defaults(), 'confirmed'],
        ]);

        $request->user()->update([
            'password' => Hash::make($validated['password']),
            'password_changed_at' => now(),
        ]);

        if ($wasExpired) {
            return redirect()
                ->route('dashboard')
                ->with('success', 'Your password has been updated successfully.');
        }

        return back()->with('success', 'Your password has been updated successfully.');
    }
}
