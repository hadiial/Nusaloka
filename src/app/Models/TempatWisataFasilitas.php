<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TempatWisataFasilitas extends Model
{
    protected $table = 'tempat_wisata_fasilitas';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'tempat_wisata_id',
        'fasilitas_id',
    ];

    public function tempatWisata(): BelongsTo
    {
        return $this->belongsTo(TempatWisata::class, 'tempat_wisata_id');
    }

    public function fasilitas(): BelongsTo
    {
        return $this->belongsTo(Fasilitas::class, 'fasilitas_id');
    }
}
