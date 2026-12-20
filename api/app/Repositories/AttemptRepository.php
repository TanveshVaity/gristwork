<?php

namespace App\Repositories;

use Illuminate\Database\Query\Builder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class AttemptRepository
{
    private const ITEM = [
        'resources.id', 'resources.title', 'resources.url', 'resources.source_name', 'resources.thumbnail_url',
        'resources.kind', 'attempts.status', 'attempts.next_step', 'attempts.planned_for',
    ];

    public function createFirst(int $userId, int $resourceId): void
    {
        DB::table('attempts')->insert([
            'user_id' => $userId,
            'resource_id' => $resourceId,
            'attempt_no' => 1,
            'status' => 'up_next',
            'planned_for' => null,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function active(int $userId, int $limit): Collection
    {
        return $this->open($userId, 'active')->orderBy('attempts.started_at')->orderBy('attempts.id')->limit($limit)->get(self::ITEM);
    }

    public function upNext(int $userId): Collection
    {
        return $this->open($userId, 'up_next')->orderByRaw('attempts.planned_for asc nulls last')->orderByDesc('attempts.id')->get(self::ITEM);
    }

    public function findItem(int $userId, int $resourceId): ?object
    {
        return DB::table('resources')
            ->leftJoin('attempts', 'attempts.resource_id', '=', 'resources.id')
            ->where(['resources.user_id' => $userId, 'resources.id' => $resourceId])
            ->orderByDesc('attempts.attempt_no')
            ->first([...self::ITEM, 'resources.description', 'resources.note', 'resources.created_at', 'attempts.started_at', 'attempts.closed_at as finished_at']);
    }

    public function lockActive(int $userId, int $resourceId): ?int
    {
        return DB::table('attempts')
            ->where(['user_id' => $userId, 'resource_id' => $resourceId, 'status' => 'active'])
            ->lockForUpdate()
            ->value('id');
    }

    public function finish(int $attemptId): void
    {
        DB::table('attempts')->where('id', $attemptId)->update([
            'status' => 'finished',
            'closed_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function lockUser(int $userId): void
    {
        DB::table('users')->where('id', $userId)->lockForUpdate()->first(['id']);
    }

    public function countActive(int $userId): int
    {
        return DB::table('attempts')->where(['user_id' => $userId, 'status' => 'active'])->count();
    }

    public function hasBeenWorkedOn(int $resourceId): bool
    {
        return DB::table('attempts')->where('resource_id', $resourceId)->where('status', '!=', 'up_next')->exists();
    }

    /** @param array<string, mixed> $attributes */
    public function updateUpNext(int $userId, int $resourceId, array $attributes): bool
    {
        return DB::table('attempts')
            ->where(['user_id' => $userId, 'resource_id' => $resourceId, 'status' => 'up_next'])
            ->update($attributes + ['updated_at' => now()]) > 0;
    }

    private function open(int $userId, string $status): Builder
    {
        return DB::table('attempts')
            ->join('resources', 'resources.id', '=', 'attempts.resource_id')
            ->where(['attempts.user_id' => $userId, 'attempts.status' => $status])
            ->whereNull('resources.archived_at');
    }
}
