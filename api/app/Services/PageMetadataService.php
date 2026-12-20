<?php

namespace App\Services;

use App\Helpers\UrlHelper;
use DOMDocument;
use DOMXPath;
use GuzzleHttp\Psr7\FnStream;
use GuzzleHttp\Psr7\StreamWrapper;
use GuzzleHttp\Psr7\Uri;
use GuzzleHttp\Psr7\UriResolver;
use GuzzleHttp\Psr7\Utils;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Psr\Http\Message\UriInterface;
use Symfony\Component\HttpFoundation\IpUtils;

class PageMetadataService
{
    private const MAX_BYTES = 2 * 1024 * 1024;

    private const MAX_REDIRECTS = 5;

    private const MAX_SECONDS = 8;

    /** Ranges that FILTER_FLAG_GLOBAL_RANGE lets through: multicast and NAT64. */
    private const ALSO_BLOCKED = ['224.0.0.0/4', 'ff00::/8', '64:ff9b::/96', '64:ff9b:1::/48'];

    /** @return array{title: string, source_name: string, description: ?string, thumbnail_url: ?string} */
    public function for(string $url): array
    {
        $host = UrlHelper::host($url) ?? '';
        $found = rescue(fn () => self::read(new Uri($url)), [], report: false);

        return [
            'title' => Str::substr($found['title'] ?? $host, 0, 255),
            'source_name' => Str::substr($found['source_name'] ?? $host, 0, 255),
            'description' => $found['description'] ?? null,
            'thumbnail_url' => $found['thumbnail_url'] ?? null,
        ];
    }

    /** @return array<string, string> */
    private static function read(UriInterface $uri): array
    {
        $deadline = microtime(true) + self::MAX_SECONDS;

        for ($hop = 0; $hop <= self::MAX_REDIRECTS; $hop++) {
            $timeLeft = $deadline - microtime(true);
            $pin = self::publicAddress($uri);

            if ($pin === null || $timeLeft <= 0) {
                return [];
            }

            $body = Utils::streamFor('');
            $sink = FnStream::decorate($body, ['write' => function (string $chunk) use ($body): int {
                $body->write(substr($chunk, 0, max(0, self::MAX_BYTES - (int) $body->getSize())));

                return strlen($chunk);
            }]);

            $response = Http::withoutRedirecting()
                ->connectTimeout(min(3, $timeLeft))
                ->timeout($timeLeft)
                ->withUserAgent('Gristwork link preview')
                // A proxy would resolve the name itself and skip the pinned address.
                ->withOptions(['proxy' => '', 'curl' => $pin])
                ->sink(StreamWrapper::getResource($sink))
                ->get((string) $uri);

            if ($response->redirect() && $response->header('Location') !== '') {
                $uri = UriResolver::resolve($uri, new Uri($response->header('Location')));

                continue;
            }

            if (! $response->successful() || ! str_starts_with(strtolower($response->header('Content-Type')), 'text/html')) {
                return [];
            }

            return self::parse((string) $body, $uri);
        }

        return [];
    }

    /** @return array<int, mixed>|null */
    private static function publicAddress(UriInterface $uri): ?array
    {
        $host = $uri->getHost();
        $literal = trim($host, '[]');

        if (! in_array($uri->getScheme(), ['http', 'https'], true) || $uri->getUserInfo() !== '') {
            return null;
        }

        if (filter_var($literal, FILTER_VALIDATE_IP)) {
            return self::isPublic($literal) ? [] : null;
        }

        if (! preg_match('/^[a-z0-9._-]+$/', $host)) {
            return null;
        }

        $records = @dns_get_record($host, DNS_A | DNS_AAAA) ?: [];
        $addresses = array_filter(array_map(fn (array $record) => $record['ip'] ?? $record['ipv6'] ?? null, $records));

        if ($addresses === [] || ! array_all($addresses, self::isPublic(...))) {
            return null;
        }

        $port = $uri->getPort() ?? ($uri->getScheme() === 'https' ? 443 : 80);

        return [CURLOPT_RESOLVE => ["{$host}:{$port}:".implode(',', $addresses)]];
    }

    private static function isPublic(string $ip): bool
    {
        return filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_GLOBAL_RANGE) !== false
            && ! IpUtils::checkIp($ip, self::ALSO_BLOCKED);
    }

    /** @return array<string, string> */
    private static function parse(string $html, UriInterface $base): array
    {
        $dom = new DOMDocument;
        $dom->loadHTML('<?xml encoding="utf-8">'.mb_scrub($html), LIBXML_NOERROR | LIBXML_NOWARNING);
        $xpath = new DOMXPath($dom);

        $read = fn (string $query) => Str::squish($xpath->evaluate("string({$query})")) ?: null;
        $meta = fn (string $key) => $read("//head//meta[@property='{$key}' or @name='{$key}']/@content");

        $found = [
            'title' => $meta('og:title') ?? $read('//head//title'),
            'source_name' => $meta('og:site_name'),
            'description' => Str::limit(Str::squish(strip_tags(
                $meta('og:description') ?? $meta('twitter:description') ?? $meta('description') ?? ''
            )), 300, '…', preserveWords: true),
        ];

        if ($image = $meta('og:image') ?? $meta('twitter:image')) {
            $image = UriResolver::resolve($base, new Uri($image));

            if (in_array($image->getScheme(), ['http', 'https'], true)) {
                $found['thumbnail_url'] = (string) $image;
            }
        }

        return array_filter($found);
    }
}
