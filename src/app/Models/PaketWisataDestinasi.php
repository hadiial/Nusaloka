<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PaketWisataDestinasi extends Model
{
    protected $table = 'paket_wisata_destinasi';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'paket_wisata_id',
        'tempat_wisata_id',
        'urutan',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'urutan' => 'integer',
        ];
    }

    public function paketWisata(): BelongsTo
    {
        return $this->belongsTo(PaketWisata::class, 'paket_wisata_id');
    }

    public function tempatWisata(): BelongsTo
    {
        return $this->belongsTo(TempatWisata::class, 'tempat_wisata_id');
    }
}
