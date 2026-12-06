<?php

use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

uses(RefreshDatabase::class);

/**
 * Assert the insert fails on the named constraint. The savepoint keeps the test's
 * outer Postgres transaction usable after the failure.
 */
function expectRejected(Closure $insert, string $constraint): void
{
    expect(fn () => DB::transaction($insert))->toThrow(QueryException::class, $constraint);
}

/** @param array<string, mixed> $overrides */
function insertUser(array $overrides = []): int
{
    return DB::table('users')->insertGetId($overrides + [
        'name' => 'Test User',
        'email' => Str::random(10).'@example.com',
        'username' => Str::lower(Str::random(10)),
    ]);
}

function insertResource(int $userId, string $kind = 'learn'): int
{
    return DB::table('resources')->insertGetId([
        'user_id' => $userId,
        'url' => 'https://example.com/'.Str::random(8),
        'url_normalized' => Str::random(12),
        'title' => 'Example',
        'kind' => $kind,
    ]);
}

function insertAttempt(int $userId, int $resourceId, string $status, int $attemptNo = 1): int
{
    return DB::table('attempts')->insertGetId([
        'user_id' => $userId,
        'resource_id' => $resourceId,
        'attempt_no' => $attemptNo,
        'status' => $status,
    ]);
}

function insertTakeaway(int $userId, int $attemptId, ?int $resourceId): int
{
    return DB::table('takeaways')->insertGetId([
        'user_id' => $userId,
        'attempt_id' => $attemptId,
        'resource_id' => $resourceId,
        'body' => 'One line.',
        'source_title' => 'Example',
        'source_url' => 'https://example.com',
        'slug' => 'one-line',
    ]);
}

test('a resource cannot have a second open attempt', function (string $firstOpenStatus, string $secondOpenStatus) {
    $userId = insertUser();
    $resourceId = insertResource($userId);
    insertAttempt($userId, $resourceId, $firstOpenStatus);

    expectRejected(
        fn () => insertAttempt($userId, $resourceId, $secondOpenStatus, 2),
        'attempts_one_open_per_resource',
    );
})->with([
    'active then up_next' => ['active', 'up_next'],
    'up_next then active' => ['up_next', 'active'],
    'active then active' => ['active', 'active'],
    'up_next then up_next' => ['up_next', 'up_next'],
]);

test('a new attempt is allowed once the previous one is closed', function (string $closedStatus) {
    $userId = insertUser();
    $resourceId = insertResource($userId);
    insertAttempt($userId, $resourceId, $closedStatus);

    insertAttempt($userId, $resourceId, 'active', 2);

    expect(DB::table('attempts')->where('resource_id', $resourceId)->count())->toBe(2);
})->with(['finished', 'let_go']);

test('an invalid attempt status is rejected', function () {
    $userId = insertUser();
    $resourceId = insertResource($userId);

    expectRejected(fn () => insertAttempt($userId, $resourceId, 'bogus'), 'attempts_status_check');
});

test('an invalid resource kind is rejected', function () {
    $userId = insertUser();

    expectRejected(fn () => insertResource($userId, 'other'), 'resources_kind_check');
});

test('a duplicate attempt number for a resource is rejected', function () {
    $userId = insertUser();
    $resourceId = insertResource($userId);
    insertAttempt($userId, $resourceId, 'finished', 1);

    expectRejected(
        fn () => insertAttempt($userId, $resourceId, 'finished', 1),
        'attempts_resource_id_attempt_no_unique',
    );
});

test('deleting a resource keeps its takeaway and nulls the link', function () {
    $userId = insertUser();
    $resourceId = insertResource($userId);
    $attemptId = insertAttempt($userId, $resourceId, 'active');
    $takeawayId = insertTakeaway($userId, $attemptId, $resourceId);

    DB::table('resources')->where('id', $resourceId)->delete();

    expect(DB::table('takeaways')->where('id', $takeawayId)->value('resource_id'))->toBeNull()
        ->and(DB::table('takeaways')->where('id', $takeawayId)->exists())->toBeTrue()
        ->and(DB::table('attempts')->where('id', $attemptId)->exists())->toBeFalse();
});

test('deleting a user cascades to everything they own', function () {
    $userId = insertUser();
    $resourceId = insertResource($userId);
    $attemptId = insertAttempt($userId, $resourceId, 'active');
    DB::table('progress_notes')->insert(['attempt_id' => $attemptId, 'user_id' => $userId, 'note' => 'n']);
    insertTakeaway($userId, $attemptId, $resourceId);

    DB::table('users')->where('id', $userId)->delete();

    foreach (['resources', 'attempts', 'progress_notes', 'takeaways'] as $table) {
        expect(DB::table($table)->count())->toBe(0, "{$table} rows should be deleted with the user");
    }
});

test('an uppercase username is rejected', function () {
    expectRejected(fn () => insertUser(['username' => 'JaneDoe']), 'users_username_lowercase_check');
});

test('an email that differs only by case is rejected', function () {
    insertUser(['email' => 'Jane@Example.com']);

    expectRejected(fn () => insertUser(['email' => 'jane@example.com']), 'users_email_lower_unique');
});
