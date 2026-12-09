<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class TempatWisata extends Model
{
    protected $table = 'tempat_wisata';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'kota_id',
        'kategori_id',
        'nama',
        'alamat',
        'link_gmaps',
        'deskripsi',
        'htm',
        'rating',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'htm' => 'decimal:2',
            'rating' => 'decimal:1',
        ];
    }

    public function kota(): BelongsTo
    {
        return $this->belongsTo(Kota::class, 'kota_id');
    }

    public function kategori(): BelongsTo
    {
        return $this->belongsTo(Kategori::class, 'kategori_id');
    }

    public function foto(): HasMany
    {
        return $this->hasMany(FotoTempatWisata::class, 'tempat_wisata_id');
    }

    public function fasilitas(): BelongsToMany
    {
        return $this->belongsToMany(
            Fasilitas::class,
            'tempat_wisata_fasilitas',
            'tempat_wisata_id',
            'fasilitas_id'
        )->withTimestamps();
    }

    public function paketWisata(): BelongsToMany
    {
        return $this->belongsToMany(
            PaketWisata::class,
            'paket_wisata_destinasi',
            'tempat_wisata_id',
            'paket_wisata_id'
        )->withPivot('urutan')->withTimestamps();
    }
}
