<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Factory;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;

uses(RefreshDatabase::class);

beforeEach(function () {
    Http::preventStrayRequests();
    Http::fake();
    $this->user = User::factory()->create();
});

function save(string $url, string $kind = 'learn')
{
    return test()->actingAs(test()->user)->postJson('/api/resources', ['url' => $url, 'kind' => $kind]);
}

test('a learn link is saved with one unplanned up_next attempt', function () {
    $id = save('https://docs.test/guide')->assertCreated()->json('id');

    $this->assertDatabaseHas('resources', ['id' => $id, 'user_id' => $this->user->id, 'kind' => 'learn', 'title' => 'docs.test']);
    $this->assertDatabaseHas('attempts', [
        'resource_id' => $id, 'user_id' => $this->user->id, 'attempt_no' => 1, 'status' => 'up_next', 'planned_for' => null,
    ]);
});

test('a keep link has no attempt', function () {
    save('https://tool.test', 'keep')->assertCreated();

    $this->assertDatabaseCount('resources', 1);
    $this->assertDatabaseCount('attempts', 0);
});

test('links are normalized', function (string $input, string $url, string $normalized) {
    save($input)->assertCreated()->assertJson(['url' => $url, 'url_normalized' => $normalized]);
})->with([
    'missing scheme' => ['docs.test/a', 'https://docs.test/a', 'https://docs.test/a'],
    'leading slashes' => ['//docs.test/a', 'https://docs.test/a', 'https://docs.test/a'],
    'http is kept' => ['http://docs.test/a', 'http://docs.test/a', 'http://docs.test/a'],
    'port without scheme' => ['docs.test:8080/a', 'https://docs.test:8080/a', 'https://docs.test:8080/a'],
    'host case only' => ['HTTP://Docs.TEST/Path/', 'HTTP://Docs.TEST/Path/', 'http://docs.test/Path'],
    'fragment and utm' => [
        'https://docs.test/a/?utm_source=x&id=7&UTM_Medium=y&a.b=C%20d#part',
        'https://docs.test/a/?utm_source=x&id=7&UTM_Medium=y&a.b=C%20d#part',
        'https://docs.test/a?id=7&a.b=C%20d',
    ],
    'only utm' => ['https://docs.test/?utm_source=x', 'https://docs.test/?utm_source=x', 'https://docs.test'],
]);

test('invalid input is rejected', function (array $input, string $field) {
    $this->actingAs($this->user)->postJson('/api/resources', $input)->assertJsonValidationErrorFor($field);

    $this->assertDatabaseCount('resources', 0);
})->with([
    'no url' => [['kind' => 'learn'], 'url'],
    'ftp' => [['url' => 'ftp://docs.test', 'kind' => 'learn'], 'url'],
    'mailto' => [['url' => 'mailto:someone@docs.test', 'kind' => 'learn'], 'url'],
    'javascript' => [['url' => 'javascript:alert(1)', 'kind' => 'learn'], 'url'],
    'impossible port' => [['url' => 'https://docs.test:99999', 'kind' => 'learn'], 'url'],
    'unknown kind' => [['url' => 'https://docs.test', 'kind' => 'later'], 'kind'],
]);

test('signed-out requests are rejected', function () {
    $this->postJson('/api/resources', ['url' => 'https://docs.test', 'kind' => 'learn'])->assertUnauthorized();
});

test('saving the same link again returns 409 with the saved one', function () {
    $id = save('https://docs.test/a')->json('id');

    save('DOCS.test/a/#top', 'keep')->assertConflict()->assertJson(['id' => $id, 'kind' => 'learn']);

    $this->assertDatabaseCount('resources', 1);
    $this->assertDatabaseCount('attempts', 1);
});

test('another user can save the same link', function () {
    save('https://docs.test/a')->assertCreated();
    $this->user = User::factory()->create();

    save('https://docs.test/a')->assertCreated();
});

test('a duplicate that slips past the check returns 409', function () {
    Http::swap(new Factory);
    Http::preventStrayRequests();
    Http::fake(function () {
        DB::table('resources')->insert([
            'user_id' => test()->user->id, 'url' => 'https://8.8.8.8', 'url_normalized' => 'https://8.8.8.8',
            'title' => 'First', 'kind' => 'keep',
        ]);

        return Http::response();
    });

    save('https://8.8.8.8')->assertConflict()->assertJson(['title' => 'First']);

    $this->assertDatabaseCount('attempts', 0);
});

test('page metadata is saved', function () {
    Http::swap(new Factory);
    Http::preventStrayRequests();
    Http::fake([
        '8.8.8.8/old' => Http::response('', 302, ['Location' => '/new']),
        '8.8.8.8/new' => Http::response(
            '<title>Fallback</title><meta property="og:title" content=" Café  guide ">'
            .'<meta property="og:site_name" content="Docs"><meta property="og:image" content="/cover.png">',
            200,
            ['Content-Type' => 'text/html; charset=utf-8'],
        ),
    ]);

    save('https://8.8.8.8/old')->assertCreated()->assertJson([
        'title' => 'Café guide',
        'source_name' => 'Docs',
        'thumbnail_url' => 'https://8.8.8.8/cover.png',
    ]);
});

test('only the start of a large page is read', function () {
    Http::swap(new Factory);
    Http::preventStrayRequests();
    Http::fake(['*' => Http::response(
        str_repeat(' ', 2 * 1024 * 1024).'<title>Too far down</title>', 200, ['Content-Type' => 'text/html'],
    )]);

    save('https://8.8.8.8')->assertCreated()->assertJson(['title' => '8.8.8.8']);
});

test('tags far down a heavy page are still read', function () {
    Http::swap(new Factory);
    Http::preventStrayRequests();
    Http::fake(['*' => Http::response(
        str_repeat(' ', 900 * 1024).'<meta property="og:title" content="A video">', 200, ['Content-Type' => 'text/html'],
    )]);

    save('https://8.8.8.8')->assertCreated()->assertJson(['title' => 'A video']);
});

test('the description is cleaned and stored', function (string $head, ?string $description) {
    Http::swap(new Factory);
    Http::preventStrayRequests();
    Http::fake(['*' => Http::response("<head>{$head}</head>", 200, ['Content-Type' => 'text/html'])]);

    save('https://8.8.8.8')->assertCreated()->assertJson(['description' => $description]);
})->with([
    'open graph wins' => ['<meta name="description" content="C"><meta name="twitter:description" content="B"><meta property="og:description" content="A">', 'A'],
    'then twitter' => ['<meta name="description" content="C"><meta name="twitter:description" content="B">', 'B'],
    'then the plain tag, cleaned' => ['<meta name="description" content="  One &lt;b&gt;two&lt;/b&gt;   three ">', 'One two three'],
    'long text is cut' => ['<meta name="description" content="'.str_repeat('word ', 100).'">', rtrim(str_repeat('word ', 59)).'…'],
    'none' => ['<title>T</title>', null],
]);

test('private addresses are never requested', function (string $url) {
    save($url)->assertCreated();

    Http::assertNothingSent();
})->with([
    'http://127.0.0.1', 'http://10.0.0.5', 'http://192.168.1.1', 'http://169.254.169.254/latest/meta-data',
    'http://100.64.0.1', 'http://224.0.0.1', 'http://[::1]', 'http://[fd00::1]', 'http://[::ffff:127.0.0.1]',
    'http://[64:ff9b::7f00:1]', 'http://2130706433', 'http://localhost',
]);

test('a redirect to a private address is not followed', function () {
    Http::swap(new Factory);
    Http::preventStrayRequests();
    Http::fake(['*' => Http::response('', 302, ['Location' => 'http://169.254.169.254/'])]);

    save('https://8.8.8.8')->assertCreated()->assertJson(['title' => '8.8.8.8']);

    Http::assertSentCount(1);
});

test('a link with credentials is rejected and never requested', function (string $url) {
    save($url)->assertJsonValidationErrors(['url' => 'Remove the username and password from the link.']);

    $this->assertDatabaseCount('resources', 0);
    Http::assertNothingSent();
})->with(['https://user:secret@docs.test', 'http://8.8.8.8@127.0.0.1', 'https://token@8.8.8.8']);

test('a redirect that adds credentials is not followed', function () {
    Http::swap(new Factory);
    Http::preventStrayRequests();
    Http::fake(['*' => Http::response('', 302, ['Location' => 'http://user:secret@8.8.4.4/'])]);

    save('https://8.8.8.8')->assertCreated();

    Http::assertSentCount(1);
});
