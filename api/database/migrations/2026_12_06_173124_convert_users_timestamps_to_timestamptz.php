<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * Existing values were written by Laravel in UTC (app.timezone), so they are
     * reinterpreted as UTC.
     */
    public function up(): void
    {
        DB::statement(<<<'SQL'
            alter table users
                alter column created_at type timestamp(0) with time zone using created_at at time zone 'UTC',
                alter column updated_at type timestamp(0) with time zone using updated_at at time zone 'UTC'
            SQL);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement(<<<'SQL'
            alter table users
                alter column created_at type timestamp(0) without time zone using created_at at time zone 'UTC',
                alter column updated_at type timestamp(0) without time zone using updated_at at time zone 'UTC'
            SQL);
    }
};
