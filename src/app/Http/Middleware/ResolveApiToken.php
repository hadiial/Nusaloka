<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Symfony\Component\HttpFoundation\Response;

class ResolveApiToken
{
    public const CACHE_PREFIX = 'nusaloka_api_token:';

    public function handle(Request $request, Closure $next): Response
    {
        $plainToken = $request->bearerToken();

        if ($plainToken) {
            $userId = Cache::get(self::CACHE_PREFIX.hash('sha256', $plainToken));
            if ($userId) {
                $user = User::find($userId);
                if ($user) {
                    $request->setUserResolver(static fn () => $user);
                }
            }
        }

        return $next($request);
    }
}
