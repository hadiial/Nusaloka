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
        Schema::create('reservasi', function (Blueprint $table) {
            $table->id();
            $table->foreignId('wisatawan_id')->constrained('users');
            $table->foreignId('paket_wisata_id')->constrained('paket_wisata');
            $table->unsignedInteger('kuantitas');
            $table->date('tanggal_kunjungan');
            $table->decimal('harga_satuan', 12, 2);
            $table->decimal('total', 14, 2);
            $table->enum('status_reservasi', ['pending', 'confirmed', 'cancelled'])->default('pending');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('reservasi');
    }
};
