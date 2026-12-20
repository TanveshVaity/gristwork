<?php

namespace App\Helpers;

use GuzzleHttp\Psr7\Exception\MalformedUriException;
use GuzzleHttp\Psr7\Uri;
use Illuminate\Support\Str;

class UrlHelper
{
    public static function addMissingScheme(string $url): string
    {
        if ($url === '' || preg_match('/^[a-z][a-z0-9+.-]*:(?!\d+(\/|\?|#|$))/i', $url)) {
            return $url;
        }

        return 'https://'.ltrim($url, '/');
    }

    public static function hasCredentials(string $url): bool
    {
        try {
            return (new Uri($url))->getUserInfo() !== '';
        } catch (MalformedUriException) {
            return false;
        }
    }

    public static function host(string $url): ?string
    {
        try {
            return Str::chopStart(Str::lower((new Uri($url))->getHost()), 'www.') ?: null;
        } catch (MalformedUriException) {
            return null;
        }
    }

    public static function normalize(string $url): ?string
    {
        try {
            $uri = new Uri($url);
        } catch (MalformedUriException) {
            return null;
        }

        $query = collect(explode('&', $uri->getQuery()))
            ->reject(fn (string $pair) => $pair === '' || Str::startsWith(Str::lower(rawurldecode($pair)), 'utm_'))
            ->implode('&');

        return (string) $uri
            ->withHost(Str::lower($uri->getHost()))
            ->withPath(rtrim($uri->getPath(), '/'))
            ->withQuery($query)
            ->withFragment('');
    }
}
