<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('takeaways', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('attempt_id')->unique()->constrained()->cascadeOnDelete();
            $table->foreignId('resource_id')->nullable()->constrained()->nullOnDelete();
            $table->string('body', 280);
            $table->string('source_title');
            $table->text('source_url');
            $table->string('slug', 80);
            $table->timestampTz('published_at')->nullable();
            $table->timestampTz('edited_at')->nullable();
            $table->integer('view_count')->default(0);
            $table->timestampsTz();

            $table->unique(['user_id', 'slug']);
            $table->index(['user_id', 'published_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('takeaways');
    }
};
