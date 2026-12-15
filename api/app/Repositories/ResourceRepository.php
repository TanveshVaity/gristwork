<?php

namespace App\Repositories;

use Illuminate\Support\Facades\DB;

class ResourceRepository
{
    public function find(int $id): ?object
    {
        return DB::table('resources')->find($id);
    }

    public function findByUrl(int $userId, string $urlNormalized): ?object
    {
        return DB::table('resources')->where(['user_id' => $userId, 'url_normalized' => $urlNormalized])->first();
    }

    public function owns(int $userId, int $id): bool
    {
        return DB::table('resources')->where(['id' => $id, 'user_id' => $userId])->exists();
    }

    public function updateNote(int $id, ?string $note): void
    {
        DB::table('resources')->where('id', $id)->update(['note' => $note, 'updated_at' => now()]);
    }

    public function delete(int $id): void
    {
        DB::table('resources')->where('id', $id)->delete();
    }

    /** @param array<string, mixed> $attributes */
    public function create(array $attributes): int
    {
        return DB::table('resources')->insertGetId($attributes + ['created_at' => now(), 'updated_at' => now()]);
    }
}
