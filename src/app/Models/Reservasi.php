<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Reservasi extends Model
{
    protected $table = 'reservasi';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'wisatawan_id',
        'paket_wisata_id',
        'kuantitas',
        'tanggal_kunjungan',
        'harga_satuan',
        'total',
        'status_reservasi',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'kuantitas' => 'integer',
            'tanggal_kunjungan' => 'date:Y-m-d',
            'harga_satuan' => 'decimal:2',
            'total' => 'decimal:2',
        ];
    }

    public function wisatawan(): BelongsTo
    {
        return $this->belongsTo(User::class, 'wisatawan_id');
    }

    public function paketWisata(): BelongsTo
    {
        return $this->belongsTo(PaketWisata::class, 'paket_wisata_id');
    }

    public function pembayaranSimulasi(): HasOne
    {
        return $this->hasOne(PembayaranSimulasi::class, 'reservasi_id');
    }
}
