<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->user = User::factory()->create();
    $this->actingAs($this->user);
    $this->body = 'TLS starts with a hello from the client, then the server proves who it is.';
});

function resourceWith(string $status, ?User $owner = null, string $kind = 'learn'): int
{
    $userId = ($owner ?? test()->user)->id;
    $url = 'https://www.docs.test/guide-'.str()->random(8);
    $id = DB::table('resources')->insertGetId([
        'user_id' => $userId, 'url' => $url, 'url_normalized' => $url, 'title' => 'What is TLS?', 'kind' => $kind,
        'created_at' => now(), 'updated_at' => now(),
    ]);

    if ($kind === 'learn') {
        DB::table('attempts')->insert([
            'user_id' => $userId, 'resource_id' => $id, 'status' => $status, 'started_at' => now(),
            'created_at' => now(), 'updated_at' => now(),
        ]);
    }

    return $id;
}

function finish(int $id, mixed $body)
{
    return test()->postJson("/api/resources/{$id}/finish", ['body' => $body]);
}

test('finishing an active item saves a takeaway that keeps the source', function () {
    $id = resourceWith('active');

    $response = finish($id, $this->body)->assertCreated()
        ->assertJsonPath('takeaway.body', $this->body)
        ->assertJsonPath('takeaway.source_title', 'What is TLS?')
        ->assertJsonPath('takeaway.source_host', 'docs.test')
        ->assertJsonPath('takeaway.resource_id', $id)
        ->assertJsonPath('resource.id', $id)
        ->assertJsonPath('resource.status', 'finished')
        ->assertJsonStructure(['takeaway' => ['id', 'source_url', 'finished_at'], 'resource' => ['finished_at']]);

    $this->assertDatabaseHas('takeaways', [
        'id' => $response->json('takeaway.id'), 'user_id' => $this->user->id, 'source_url' => DB::table('resources')->where('id', $id)->value('url'),
    ]);
    $this->assertDatabaseHas('attempts', ['resource_id' => $id, 'status' => 'finished']);
    expect(DB::table('attempts')->where('resource_id', $id)->value('closed_at'))->not->toBeNull();
});

test('finishing frees the slot', function () {
    $ids = array_map(fn () => resourceWith('active'), range(1, 3));
    $waiting = resourceWith('up_next');

    $this->postJson("/api/resources/{$waiting}/start")->assertConflict();

    finish($ids[0], $this->body)->assertCreated()->assertJsonPath('resource.slots_free', 1);

    $this->postJson("/api/resources/{$waiting}/start")->assertOk();
});

test('the takeaway length is validated', function (mixed $body, bool $valid) {
    $response = finish(resourceWith('active'), $body);

    if ($valid) {
        $response->assertCreated();
    } else {
        $response->assertUnprocessable()->assertJsonValidationErrorFor('body');
        $this->assertDatabaseCount('takeaways', 0);
    }
})->with([
    'missing' => [null, false],
    'blank' => ['     ', false],
    'one short of the minimum' => [str_repeat('a', 19), false],
    'the minimum' => [str_repeat('a', 20), true],
    'the maximum' => [str_repeat('a', 2000), true],
    'one over the maximum' => [str_repeat('a', 2001), false],
]);

test('an item that is not active cannot be finished', function (string $status, string $kind) {
    $id = resourceWith($status, kind: $kind);

    finish($id, $this->body)->assertConflict()->assertJson(['message' => 'Only an active item can be finished.']);

    $this->assertDatabaseCount('takeaways', 0);
})->with([
    'up next' => ['up_next', 'learn'],
    'finished' => ['finished', 'learn'],
    'let go' => ['let_go', 'learn'],
    'kept link' => ['', 'keep'],
]);

test('an item can only be finished once', function () {
    $id = resourceWith('active');

    finish($id, $this->body)->assertCreated();
    finish($id, $this->body)->assertConflict();

    $this->assertDatabaseCount('takeaways', 1);
});

test('another user cannot finish your item', function () {
    $id = resourceWith('active', User::factory()->create());

    finish($id, $this->body)->assertNotFound();

    $this->assertDatabaseCount('takeaways', 0);
    $this->assertDatabaseHas('attempts', ['resource_id' => $id, 'status' => 'active']);
});

test('takeaways are listed newest first and only your own', function () {
    $first = finish(resourceWith('active'), $this->body)->json('takeaway.id');
    $second = finish(resourceWith('active'), $this->body)->json('takeaway.id');
    finish(resourceWith('active', $other = User::factory()->create()), $this->body)->assertNotFound();
    DB::table('takeaways')->insert([
        'user_id' => $other->id, 'body' => 'Not yours', 'source_title' => 'x', 'source_url' => 'https://x.test', 'slug' => 'x',
        'created_at' => now(), 'updated_at' => now(),
    ]);

    $this->getJson('/api/takeaways')->assertOk()->assertJsonCount(2)->assertJsonPath('0.id', $second)->assertJsonPath('1.id', $first);
});

test('a takeaway can be read by its owner only', function () {
    $id = finish(resourceWith('active'), $this->body)->json('takeaway.id');
    $foreign = DB::table('takeaways')->insertGetId([
        'user_id' => User::factory()->create()->id, 'body' => 'Not yours', 'source_title' => 'x', 'source_url' => 'https://x.test', 'slug' => 'x',
        'created_at' => now(), 'updated_at' => now(),
    ]);

    $this->getJson("/api/takeaways/{$id}")->assertOk()->assertJsonPath('body', $this->body)->assertJsonMissingPath('user_id');
    $this->getJson("/api/takeaways/{$foreign}")->assertNotFound();
});

test('signed-out visitors get nothing', function () {
    auth()->logout();
    app('auth')->forgetGuards();

    $this->getJson('/api/takeaways')->assertUnauthorized();
    $this->postJson('/api/resources/1/finish', ['body' => $this->body])->assertUnauthorized();
});
