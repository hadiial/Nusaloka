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
        Schema::create('tempat_wisata', function (Blueprint $table) {
            $table->id();
            $table->foreignId('kota_id')->constrained('kota');
            $table->foreignId('kategori_id')->constrained('kategori');
            $table->string('nama');
            $table->text('alamat');
            $table->string('link_gmaps')->nullable();
            $table->text('deskripsi')->nullable();
            $table->decimal('htm', 12, 2)->default(0);
            $table->decimal('rating', 2, 1)->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tempat_wisata');
    }
};
