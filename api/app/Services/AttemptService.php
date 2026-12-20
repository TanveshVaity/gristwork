<?php

namespace App\Services;

use App\Repositories\AttemptRepository;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class AttemptService
{
    private const SLOTS = 3;

    public function __construct(private AttemptRepository $attempts) {}

    /** @return array{active: mixed, up_next: mixed} */
    public function home(int $userId): array
    {
        return [
            'active' => $this->attempts->active($userId, self::SLOTS),
            'up_next' => $this->attempts->upNext($userId),
        ];
    }

    public function item(int $userId, int $resourceId): object
    {
        $item = $this->attempts->findItem($userId, $resourceId) ?? abort(404);

        $item->created_at = Carbon::parse($item->created_at)->toIso8601String();
        $item->started_at = $item->started_at ? Carbon::parse($item->started_at)->toIso8601String() : null;
        $item->finished_at = $item->finished_at ? Carbon::parse($item->finished_at)->toIso8601String() : null;
        $item->slots_free = max(0, self::SLOTS - $this->attempts->countActive($userId));

        return $item;
    }

    /** @param array<string, mixed> $changes */
    public function update(int $userId, int $resourceId, array $changes): object
    {
        $this->item($userId, $resourceId);

        abort_unless($this->attempts->updateUpNext($userId, $resourceId, $changes), 409, 'This item is no longer in Up next.');

        return $this->item($userId, $resourceId);
    }

    public function start(int $userId, int $resourceId): object
    {
        $this->item($userId, $resourceId);

        DB::transaction(function () use ($userId, $resourceId) {
            $this->attempts->lockUser($userId);

            abort_if($this->attempts->countActive($userId) >= self::SLOTS, 409, 'All 3 slots are full. Finish one first.');

            $started = $this->attempts->updateUpNext($userId, $resourceId, [
                'status' => 'active',
                'started_at' => now(),
                'last_progress_at' => now(),
            ]);

            abort_unless($started, 409, 'This item is no longer in Up next.');
        });

        return $this->item($userId, $resourceId);
    }
}
