<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Kota extends Model
{
    protected $table = 'kota';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'nama_kota',
    ];

    public function tempatWisata(): HasMany
    {
        return $this->hasMany(TempatWisata::class, 'kota_id');
    }
}
