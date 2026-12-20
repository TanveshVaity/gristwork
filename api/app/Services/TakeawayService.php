<?php

namespace App\Services;

use App\Helpers\UrlHelper;
use App\Repositories\AttemptRepository;
use App\Repositories\TakeawayRepository;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class TakeawayService
{
    private const NOT_ACTIVE = 'Only an active item can be finished.';

    public function __construct(
        private TakeawayRepository $takeaways,
        private AttemptRepository $attempts,
        private AttemptService $items,
    ) {}

    /** @return array{takeaway: object, resource: object} */
    public function finish(int $userId, int $resourceId, string $body): array
    {
        $item = $this->items->item($userId, $resourceId);

        abort_unless($item->status === 'active', 409, self::NOT_ACTIVE);

        $takeawayId = DB::transaction(function () use ($userId, $resourceId, $body, $item) {
            $attemptId = $this->attempts->lockActive($userId, $resourceId) ?? abort(409, self::NOT_ACTIVE);

            $this->attempts->finish($attemptId);

            return $this->takeaways->create([
                'user_id' => $userId,
                'attempt_id' => $attemptId,
                'resource_id' => $resourceId,
                'body' => $body,
                'source_title' => $item->title,
                'source_url' => $item->url,
                'source_host' => UrlHelper::host($item->url),
                'slug' => Str::limit(Str::slug($item->title) ?: 'takeaway', 60, '').'-'.$attemptId,
            ]);
        });

        return ['takeaway' => $this->find($userId, $takeawayId), 'resource' => $this->items->item($userId, $resourceId)];
    }

    public function find(int $userId, int $id): object
    {
        return $this->present($this->takeaways->find($userId, $id) ?? abort(404));
    }

    /** @return array<int, object> */
    public function all(int $userId): array
    {
        return $this->takeaways->forUser($userId)->map(fn (object $row) => $this->present($row))->all();
    }

    private function present(object $takeaway): object
    {
        $takeaway->finished_at = Carbon::parse($takeaway->finished_at)->toIso8601String();

        return $takeaway;
    }
}
