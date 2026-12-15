<?php

namespace App\Services;

use App\Helpers\UrlHelper;
use App\Repositories\AttemptRepository;
use App\Repositories\ResourceRepository;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ResourceService
{
    public function __construct(
        private ResourceRepository $resources,
        private AttemptRepository $attempts,
        private PageMetadataService $pageMetadata,
    ) {}

    public function delete(int $userId, int $resourceId): void
    {
        abort_unless($this->resources->owns($userId, $resourceId), 404);
        abort_if($this->attempts->hasBeenWorkedOn($resourceId), 409, 'You have already started this, so it cannot be removed.');

        $this->resources->delete($resourceId);
    }

    public function updateNote(int $userId, int $resourceId, ?string $note): void
    {
        abort_unless($this->resources->owns($userId, $resourceId), 404);

        $this->resources->updateNote($resourceId, $note);
    }

    /** @return array{resource: object, created: bool} */
    public function save(int $userId, string $url, string $kind): array
    {
        $urlNormalized = UrlHelper::normalize($url)
            ?? throw ValidationException::withMessages(['url' => __('validation.url', ['attribute' => 'url'])]);

        if ($existing = $this->resources->findByUrl($userId, $urlNormalized)) {
            return ['resource' => $existing, 'created' => false];
        }

        $metadata = $this->pageMetadata->for($url);

        try {
            $id = DB::transaction(function () use ($userId, $url, $urlNormalized, $kind, $metadata) {
                $id = $this->resources->create($metadata + [
                    'user_id' => $userId,
                    'url' => $url,
                    'url_normalized' => $urlNormalized,
                    'kind' => $kind,
                ]);

                if ($kind === 'learn') {
                    $this->attempts->createFirst($userId, $id);
                }

                return $id;
            });
        } catch (UniqueConstraintViolationException $e) {
            return ['resource' => $this->resources->findByUrl($userId, $urlNormalized) ?? throw $e, 'created' => false];
        }

        return ['resource' => $this->resources->find($id), 'created' => true];
    }
}
