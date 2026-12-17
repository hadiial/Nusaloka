<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Contracts\Cache\Repository;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Symfony\Component\HttpFoundation\Response;

class ResolveApiToken
{
    public const CACHE_PREFIX = 'nusaloka_api_token:';

    public static function tokenStore(): Repository
    {
        return Cache::store((string) config('cache.api_token_store', 'api_tokens'));
    }

    public function handle(Request $request, Closure $next): Response
    {
        $plainToken = $request->bearerToken();

        if ($plainToken) {
            $userId = self::tokenStore()->get(self::CACHE_PREFIX.hash('sha256', $plainToken));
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
