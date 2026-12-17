<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Kategori extends Model
{
    protected $table = 'kategori';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'nama_kategori',
    ];

    public function tempatWisata(): HasMany
    {
        return $this->hasMany(TempatWisata::class, 'kategori_id');
    }
}
