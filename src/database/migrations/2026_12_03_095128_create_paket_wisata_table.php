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
        Schema::create('paket_wisata', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pengelola_id')->constrained('users');
            $table->foreignId('tour_guide_id')->constrained('tour_guide');
            $table->string('nama_paket');
            $table->text('deskripsi')->nullable();
            $table->decimal('harga_satuan', 12, 2);
            $table->unsignedInteger('kuota_total');
            $table->unsignedInteger('sisa_kuota');
            $table->date('tanggal_mulai');
            $table->date('tanggal_selesai');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('paket_wisata');
    }
};
