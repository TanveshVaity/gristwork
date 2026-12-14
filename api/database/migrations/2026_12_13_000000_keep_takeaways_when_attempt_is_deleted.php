<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('takeaways', function (Blueprint $table) {
            $table->dropForeign(['attempt_id']);
            $table->unsignedBigInteger('attempt_id')->nullable()->change();
            $table->foreign('attempt_id')->references('id')->on('attempts')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('takeaways', function (Blueprint $table) {
            $table->dropForeign(['attempt_id']);
            $table->unsignedBigInteger('attempt_id')->nullable(false)->change();
            $table->foreign('attempt_id')->references('id')->on('attempts')->cascadeOnDelete();
        });
    }
};
