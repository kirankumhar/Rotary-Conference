<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(append: [
            \App\Http\Middleware\HandleInertiaRequests::class,
            \Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets::class,
            \App\Http\Middleware\EnsurePasswordNotExpired::class,
        ]);

        $middleware->alias([
            'scanner' => \App\Http\Middleware\EnsureScannerRole::class,
            'offline_entry' => \App\Http\Middleware\EnsureOfflineEntryRole::class,
        ]);

        $middleware->validateCsrfTokens(except: [
            'payments/ntt-atom/callback',
        ]);

        $middleware->redirectGuestsTo(fn ($request) => $request->is('admin') || $request->is('admin/*')
            ? route('admin.login')
            : route('login')
        );

        $middleware->redirectUsersTo(fn ($request) => $request->is('admin') || $request->is('admin/*')
            ? route('admin.dashboard')
            : route('dashboard')
        );
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })->create();
