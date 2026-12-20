<?php

namespace App\Http\Controllers;

use App\Services\TakeawayService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TakeawayController extends Controller
{
    public function __construct(private TakeawayService $takeaways) {}

    public function index(Request $request): JsonResponse
    {
        return response()->json($this->takeaways->all($request->user()->id));
    }

    public function show(Request $request, int $takeaway): JsonResponse
    {
        return response()->json($this->takeaways->find($request->user()->id, $takeaway));
    }

    public function finish(Request $request, int $resource): JsonResponse
    {
        $data = $request->validate(
            ['body' => ['required', 'string', 'min:20', 'max:2000']],
            attributes: ['body' => 'takeaway'],
        );

        return response()->json($this->takeaways->finish($request->user()->id, $resource, $data['body']), 201);
    }
}
