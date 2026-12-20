<?php

namespace App\Repositories;

use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class TakeawayRepository
{
    private const COLUMNS = [
        'id', 'resource_id', 'body', 'source_title', 'source_url', 'source_host', 'created_at as finished_at',
    ];

    /** @param array<string, mixed> $attributes */
    public function create(array $attributes): int
    {
        return DB::table('takeaways')->insertGetId($attributes + ['created_at' => now(), 'updated_at' => now()]);
    }

    public function find(int $userId, int $id): ?object
    {
        return DB::table('takeaways')->where(['user_id' => $userId, 'id' => $id])->first(self::COLUMNS);
    }

    public function forUser(int $userId): Collection
    {
        return DB::table('takeaways')->where('user_id', $userId)->orderByDesc('created_at')->orderByDesc('id')->get(self::COLUMNS);
    }
}
