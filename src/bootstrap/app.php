<?php

use App\Http\Middleware\EnsureUserHasRole;
use App\Http\Middleware\RequireApiAuth;
use App\Http\Middleware\ResolveApiToken;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
	$middleware->trustProxies(at: '*');

	$middleware->alias([
            'role' => EnsureUserHasRole::class,
            'api.auth' => RequireApiAuth::class,
        ]);

        $middleware->appendToGroup('api', ResolveApiToken::class);

        $middleware->redirectGuestsTo(fn () => route('login'));

        $middleware->redirectUsersTo(function (Request $request): string {
            $user = $request->user();

            if ($user && $user->isPengelola()) {
                return route('pengelola.dashboard');
            }

            return route('wisatawan.dashboard');
        });
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );
    })->create();
