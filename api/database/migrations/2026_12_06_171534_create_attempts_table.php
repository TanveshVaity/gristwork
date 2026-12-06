<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('attempts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('resource_id')->constrained()->cascadeOnDelete();
            $table->smallInteger('attempt_no')->default(1);
            $table->enum('status', ['up_next', 'active', 'finished', 'let_go']);
            $table->text('next_step')->nullable();
            $table->date('planned_for')->nullable();
            $table->string('plan_note')->nullable();
            $table->timestampTz('remind_at')->nullable();
            $table->timestampTz('reminded_at')->nullable();
            $table->timestampTz('started_at')->nullable();
            $table->timestampTz('last_progress_at')->nullable();
            $table->timestampTz('closed_at')->nullable();
            $table->timestampsTz();

            $table->index(['user_id', 'status']);
            $table->unique(['resource_id', 'attempt_no']);
        });

        // Only one open attempt per resource.
        DB::statement("create unique index attempts_one_open_per_resource on attempts (resource_id) where status in ('up_next', 'active')");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('attempts');
    }
};
