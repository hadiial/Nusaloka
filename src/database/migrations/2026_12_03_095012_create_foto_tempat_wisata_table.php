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
        Schema::create('foto_tempat_wisata', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tempat_wisata_id')->constrained('tempat_wisata')->cascadeOnDelete();
            $table->string('url_foto');
            $table->string('keterangan')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('foto_tempat_wisata');
    }
};
