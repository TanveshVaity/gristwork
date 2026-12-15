<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;

uses(RefreshDatabase::class);

beforeEach(function () {
    Http::preventStrayRequests();
    $this->user = User::factory()->create();
    $this->actingAs($this->user);
});

function item(string $status = 'up_next', array $attempt = [], ?User $owner = null, string $kind = 'learn'): int
{
    $userId = ($owner ?? test()->user)->id;
    $url = 'https://docs.test/'.str()->random(10);
    $id = DB::table('resources')->insertGetId([
        'user_id' => $userId, 'url' => $url, 'url_normalized' => $url, 'title' => 'Guide', 'kind' => $kind,
    ]);

    if ($kind === 'learn') {
        DB::table('attempts')->insert($attempt + ['user_id' => $userId, 'resource_id' => $id, 'status' => $status]);
    }

    return $id;
}

test('a new account has an empty home', function () {
    $this->getJson('/api/home')->assertOk()->assertExactJson(['active' => [], 'up_next' => []]);
});

test('home lists only your own open items', function () {
    $active = item('active', ['started_at' => now()]);
    $unplanned = item();
    $planned = item('up_next', ['planned_for' => '2030-01-01']);
    item('finished');
    item('let_go');
    item(kind: 'keep');
    item(owner: User::factory()->create());

    $home = $this->getJson('/api/home')->assertOk();

    expect($home->json('active.*.id'))->toBe([$active])
        ->and($home->json('up_next.*.id'))->toBe([$planned, $unplanned]);
    $home->assertJsonMissingPath('up_next.0.user_id');
});

test('the first step and planned day can be saved', function () {
    $id = item();

    $this->patchJson("/api/resources/{$id}/attempt", ['next_step' => 'Read the intro'])->assertOk();
    $this->patchJson("/api/resources/{$id}/attempt", ['planned_for' => '2030-01-02'])->assertOk()
        ->assertJson(['next_step' => 'Read the intro', 'planned_for' => '2030-01-02']);
});

test('a past planned day is rejected', function () {
    $this->patchJson('/api/resources/'.item().'/attempt', ['planned_for' => '2000-01-01'])
        ->assertJsonValidationErrorFor('planned_for');
});

test('starting an item makes it active', function () {
    $id = item();

    $this->postJson("/api/resources/{$id}/start")->assertOk()->assertJson(['status' => 'active']);

    expect(DB::table('attempts')->where('resource_id', $id)->value('started_at'))->not->toBeNull();
});

test('a fourth item cannot be started', function () {
    foreach (range(1, 3) as $ignored) {
        item('active');
    }
    $id = item();

    $this->postJson("/api/resources/{$id}/start")->assertConflict()
        ->assertJson(['message' => 'All 3 slots are full. Finish one first.']);

    $this->assertDatabaseHas('attempts', ['resource_id' => $id, 'status' => 'up_next']);
});

test('an item that is not up next cannot be started or edited', function () {
    $id = item('finished');

    $this->postJson("/api/resources/{$id}/start")->assertConflict();
    $this->patchJson("/api/resources/{$id}/attempt", ['next_step' => 'x'])->assertConflict();
});

test('undo removes the item and its attempt', function () {
    $id = item();

    $this->deleteJson("/api/resources/{$id}")->assertNoContent();

    $this->assertDatabaseCount('resources', 0);
    $this->assertDatabaseCount('attempts', 0);
});

test('a started item cannot be removed', function () {
    $this->deleteJson('/api/resources/'.item('active'))->assertConflict();

    $this->assertDatabaseCount('resources', 1);
});

test('notes can be saved and cleared', function () {
    $id = item(kind: 'keep');

    $this->patchJson("/api/resources/{$id}", ['note' => 'Worth a reread'])->assertNoContent();
    $this->getJson("/api/resources/{$id}")->assertJson(['note' => 'Worth a reread']);

    $this->patchJson("/api/resources/{$id}", ['note' => null])->assertNoContent();
    $this->assertDatabaseHas('resources', ['id' => $id, 'note' => null]);
});

test('a note that is too long is rejected', function () {
    $this->patchJson('/api/resources/'.item(), ['note' => str_repeat('a', 5001)])
        ->assertJsonValidationErrorFor('note');
});

test('an item reports when it was saved and how many slots are free', function () {
    item('active');
    $id = item('up_next', ['planned_for' => null]);
    DB::table('resources')->where('id', $id)->update(['created_at' => '2026-12-08 10:00:00+00']);

    $this->getJson("/api/resources/{$id}")->assertOk()
        ->assertJson(['created_at' => '2026-12-08T10:00:00+00:00', 'started_at' => null, 'slots_free' => 2]);
});

test('another user cannot see or change an item', function (string $method, string $path) {
    $id = item(owner: User::factory()->create());

    $this->json($method, "/api/resources/{$id}{$path}", ['next_step' => 'x', 'note' => 'x'])->assertNotFound();

    $this->assertDatabaseHas('attempts', ['resource_id' => $id, 'status' => 'up_next', 'next_step' => null]);
})->with([['GET', ''], ['PATCH', ''], ['DELETE', ''], ['PATCH', '/attempt'], ['POST', '/start']]);

test('signed-out visitors get nothing', function () {
    auth()->logout();
    app('auth')->forgetGuards();

    $this->getJson('/api/home')->assertUnauthorized();
});
