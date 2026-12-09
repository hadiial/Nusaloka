<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Fasilitas extends Model
{
    protected $table = 'fasilitas';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'nama_fasilitas',
    ];

    public function tempatWisata(): BelongsToMany
    {
        return $this->belongsToMany(
            TempatWisata::class,
            'tempat_wisata_fasilitas',
            'fasilitas_id',
            'tempat_wisata_id'
        )->withTimestamps();
    }
}
