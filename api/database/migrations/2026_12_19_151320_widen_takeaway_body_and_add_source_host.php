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
        Schema::table('takeaways', function (Blueprint $table) {
            $table->text('body')->change();
            $table->string('source_host')->nullable()->after('source_url');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('takeaways', function (Blueprint $table) {
            $table->dropColumn('source_host');
            $table->string('body', 280)->change();
        });
    }
};
