<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureOfflineEntryRole
{
    /**
     * Allow access only to dedicated offline entry operator accounts.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user('web');

        if (! $user || ! $user->isOfflineEntry()) {
            if ($request->expectsJson() || $request->is('api/*')) {
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied. Offline entry operator account required.',
                ], 403);
            }

            abort(403, 'Access denied. Offline entry operator account required.');
        }

        return $next($request);
    }
}
