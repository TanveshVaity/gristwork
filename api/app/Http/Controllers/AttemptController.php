<?php

namespace App\Http\Controllers;

use App\Services\AttemptService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AttemptController extends Controller
{
    public function __construct(private AttemptService $attempts) {}

    public function home(Request $request): JsonResponse
    {
        return response()->json($this->attempts->home($request->user()->id));
    }

    public function show(Request $request, int $resource): JsonResponse
    {
        return response()->json($this->attempts->item($request->user()->id, $resource));
    }

    public function update(Request $request, int $resource): JsonResponse
    {
        $changes = $request->validate([
            'next_step' => ['sometimes', 'nullable', 'string', 'max:500'],
            'planned_for' => ['sometimes', 'nullable', 'date_format:Y-m-d', 'after_or_equal:yesterday'],
        ]);

        return response()->json($this->attempts->update($request->user()->id, $resource, $changes));
    }

    public function start(Request $request, int $resource): JsonResponse
    {
        return response()->json($this->attempts->start($request->user()->id, $resource));
    }
}
