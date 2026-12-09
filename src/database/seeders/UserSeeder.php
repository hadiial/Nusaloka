<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Seed data akun pengelola dan wisatawan.
     */
    public function run(): void
    {
        $users = [
            [
                'email' => 'pengelola@nusaloka.id',
                'username' => 'admin_nusaloka',
                'nama' => 'Admin Nusaloka',
                'kontak' => '081200000001',
                'role' => 'pengelola',
                'password_hash' => Hash::make('password123'),
            ],
            [
                'email' => 'budi@nusaloka.id',
                'username' => 'budi_wisata',
                'nama' => 'Budi Santoso',
                'kontak' => '081234567890',
                'role' => 'wisatawan',
                'password_hash' => Hash::make('password123'),
            ],
            [
                'email' => 'siti@nusaloka.id',
                'username' => 'siti_travel',
                'nama' => 'Siti Rahmawati',
                'kontak' => '081298765432',
                'role' => 'wisatawan',
                'password_hash' => Hash::make('password123'),
            ],
        ];

        foreach ($users as $user) {
            User::updateOrCreate(
                ['email' => $user['email']],
                $user
            );
        }
    }
}
