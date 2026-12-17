<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PaketWisata extends Model
{
    protected $table = 'paket_wisata';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'pengelola_id',
        'tour_guide_id',
        'nama_paket',
        'deskripsi',
        'harga_satuan',
        'kuota_total',
        'sisa_kuota',
        'tanggal_mulai',
        'tanggal_selesai',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'harga_satuan' => 'decimal:2',
            'kuota_total' => 'integer',
            'sisa_kuota' => 'integer',
            'tanggal_mulai' => 'date:Y-m-d',
            'tanggal_selesai' => 'date:Y-m-d',
        ];
    }

    public function pengelola(): BelongsTo
    {
        return $this->belongsTo(User::class, 'pengelola_id');
    }

    public function tourGuide(): BelongsTo
    {
        return $this->belongsTo(TourGuide::class, 'tour_guide_id');
    }

    public function destinasi(): BelongsToMany
    {
        return $this->belongsToMany(
            TempatWisata::class,
            'paket_wisata_destinasi',
            'paket_wisata_id',
            'tempat_wisata_id'
        )->withPivot('urutan')->withTimestamps()->orderByPivot('urutan');
    }

    public function reservasi(): HasMany
    {
        return $this->hasMany(Reservasi::class, 'paket_wisata_id');
    }

    public function isExpired(): bool
    {
        return $this->tanggal_selesai->toDateString() < now()->toDateString();
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->whereDate('tanggal_selesai', '>=', now()->toDateString());
    }
}
