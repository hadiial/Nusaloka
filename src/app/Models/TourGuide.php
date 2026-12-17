<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class TourGuide extends Model
{
    protected $table = 'tour_guide';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'nama',
        'kontak',
    ];

    public function paketWisata(): HasMany
    {
        return $this->hasMany(PaketWisata::class, 'tour_guide_id');
    }
}
