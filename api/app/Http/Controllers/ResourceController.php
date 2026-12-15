<?php

namespace App\Http\Controllers;

use App\Helpers\UrlHelper;
use App\Services\ResourceService;
use Closure;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class ResourceController extends Controller
{
    public function __construct(private ResourceService $resources) {}

    public function update(Request $request, int $resource): Response
    {
        $data = $request->validate(['note' => ['present', 'nullable', 'string', 'max:5000']]);

        $this->resources->updateNote($request->user()->id, $resource, $data['note']);

        return response()->noContent();
    }

    public function destroy(Request $request, int $resource): Response
    {
        $this->resources->delete($request->user()->id, $resource);

        return response()->noContent();
    }

    public function store(Request $request): JsonResponse
    {
        if (is_string($url = $request->input('url'))) {
            $request->merge(['url' => UrlHelper::addMissingScheme($url)]);
        }

        $data = $request->validate([
            'url' => ['bail', 'required', 'string', 'max:2048', 'url:http,https', function (string $attribute, string $value, Closure $fail): void {
                if (UrlHelper::hasCredentials($value)) {
                    $fail('Remove the username and password from the link.');
                }
            }],
            'kind' => ['required', 'in:learn,keep'],
        ]);

        $result = $this->resources->save($request->user()->id, $data['url'], $data['kind']);

        return response()->json($result['resource'], $result['created'] ? 201 : 409);
    }
}
