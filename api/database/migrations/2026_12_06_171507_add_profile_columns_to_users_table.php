<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * Assumes the users table is empty: username is required and unique.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique(['email']);
            $table->string('password')->nullable()->change();
            $table->timestampTz('email_verified_at')->nullable()->change();
            $table->string('username', 30)->unique()->after('email');
            $table->string('timezone', 64)->default('UTC');
            $table->boolean('weekly_summary')->default(true);
            $table->date('last_summary_sent_on')->nullable();
        });

        DB::statement('create unique index users_email_lower_unique on users (lower(email))');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement('drop index users_email_lower_unique');

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['username', 'timezone', 'weekly_summary', 'last_summary_sent_on']);
            $table->unique('email');
        });
    }
};
