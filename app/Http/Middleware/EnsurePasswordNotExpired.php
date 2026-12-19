<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsurePasswordNotExpired
{
    /**
     * Redirect authenticated users to the password change page if their
     * password has reached the configured expiry age (default: 90 days).
     */
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->is('admin') || $request->is('admin/*')) {
            return $next($request);
        }

        $user = $request->user('web');

        if (! $user) {
            return $next($request);
        }

        if ($request->routeIs('password.change', 'password.update', 'logout', 'verification.*')) {
            return $next($request);
        }

        $expiryDays = (int) config('conference.password_expiry_days', 90);

        if ($user->needsPasswordChange($expiryDays)) {
            $days = $user->passwordDaysSinceChange();

            return redirect()
                ->route('password.change')
                ->with(
                    'warning',
                    "Reminder: It has been {$days} days since your last password change. Please update your password to continue."
                );
        }

        return $next($request);
    }
}
