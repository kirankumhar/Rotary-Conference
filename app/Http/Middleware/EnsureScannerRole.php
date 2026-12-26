<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureScannerRole
{
    /**
     * Allow access only to dedicated volunteer/scanner accounts.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user || ! $user->isScanner()) {
            if ($request->expectsJson() || $request->is('api/*')) {
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied. Scanner account required.',
                ], 403);
            }

            abort(403, 'Access denied. Scanner account required.');
        }

        return $next($request);
    }
}
