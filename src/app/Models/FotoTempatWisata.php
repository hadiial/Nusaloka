<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FotoTempatWisata extends Model
{
    protected $table = 'foto_tempat_wisata';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'tempat_wisata_id',
        'url_foto',
        'keterangan',
    ];

    public function tempatWisata(): BelongsTo
    {
        return $this->belongsTo(TempatWisata::class, 'tempat_wisata_id');
    }
}
