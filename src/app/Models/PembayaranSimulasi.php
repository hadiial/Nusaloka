<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PembayaranSimulasi extends Model
{
    protected $table = 'pembayaran_simulasi';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'reservasi_id',
        'metode_simulasi',
        'nominal',
        'status_pembayaran',
        'waktu_bayar',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'nominal' => 'decimal:2',
            'waktu_bayar' => 'datetime',
        ];
    }

    public function reservasi(): BelongsTo
    {
        return $this->belongsTo(Reservasi::class, 'reservasi_id');
    }
}
