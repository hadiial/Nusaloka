<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    protected $table = 'users';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'email',
        'password_hash',
        'role',
        'username',
        'nama',
        'kontak',
    ];

    /**
     * @var list<string>
     */
    protected $hidden = [
        'password_hash',
        'remember_token',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'password_hash' => 'hashed',
        ];
    }

    public function getAuthPasswordName(): string
    {
        return 'password_hash';
    }

    public function getAuthPassword(): string
    {
        return $this->password_hash;
    }

    public function paketWisata(): HasMany
    {
        return $this->hasMany(PaketWisata::class, 'pengelola_id');
    }

    public function reservasi(): HasMany
    {
        return $this->hasMany(Reservasi::class, 'wisatawan_id');
    }

    public function isPengelola(): bool
    {
        return $this->role === 'pengelola';
    }

    public function isWisatawan(): bool
    {
        return $this->role === 'wisatawan';
    }
}
