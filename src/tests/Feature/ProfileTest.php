<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class ProfileTest extends TestCase
{
    use RefreshDatabase;

    private function createUser(array $overrides = []): User
    {
        return User::create(array_merge([
            'nama' => 'Pengguna Awal',
            'username' => 'user_'.uniqid(),
            'email' => 'user_'.uniqid().'@nusaloka.test',
            'kontak' => '081234567890',
            'role' => 'wisatawan',
            'password_hash' => Hash::make('PasswordLama123!'),
        ], $overrides));
    }

    public function test_wisatawan_can_update_own_nama_and_kontak_without_changing_role(): void
    {
        $wisatawan = $this->createUser([
            'nama' => 'Wisatawan Lama',
            'kontak' => '081111111111',
            'role' => 'wisatawan',
        ]);

        $otherUser = $this->createUser([
            'nama' => 'Pengguna Lain',
            'kontak' => '089999999999',
            'role' => 'wisatawan',
        ]);

        $response = $this->actingAs($wisatawan)->put(route('wisatawan.profil.update'), [
            'nama' => 'Wisatawan Baru',
            'kontak' => '+62 812-3456-7890',
            'role' => 'pengelola', // Harus diabaikan oleh backend
        ]);

        $response->assertRedirect(route('wisatawan.profil.edit'));
        $response->assertSessionHas('status');

        $wisatawan->refresh();
        $otherUser->refresh();

        $this->assertSame('Wisatawan Baru', $wisatawan->nama);
        $this->assertSame('+62 812-3456-7890', $wisatawan->kontak);
        $this->assertSame('wisatawan', $wisatawan->role);

        // Pastikan data pengguna lain tidak ikut berubah
        $this->assertSame('Pengguna Lain', $otherUser->nama);
        $this->assertSame('089999999999', $otherUser->kontak);
    }

    public function test_pengelola_can_update_own_nama_and_kontak_without_changing_role(): void
    {
        $pengelola = $this->createUser([
            'nama' => 'Pengelola Lama',
            'kontak' => '082222222222',
            'role' => 'pengelola',
        ]);

        $response = $this->actingAs($pengelola)->put(route('pengelola.profil.update'), [
            'nama' => 'Pengelola Baru',
            'kontak' => '0823-9876-5432',
            'role' => 'wisatawan', // Harus diabaikan oleh backend
        ]);

        $response->assertRedirect(route('pengelola.profil.edit'));
        $response->assertSessionHas('status');

        $pengelola->refresh();

        $this->assertSame('Pengelola Baru', $pengelola->nama);
        $this->assertSame('0823-9876-5432', $pengelola->kontak);
        $this->assertSame('pengelola', $pengelola->role);
    }

    public function test_wisatawan_can_change_password_when_current_password_is_valid(): void
    {
        $wisatawan = $this->createUser([
            'role' => 'wisatawan',
            'password_hash' => Hash::make('PasswordLama123!'),
        ]);

        $response = $this->actingAs($wisatawan)->put(route('wisatawan.profil.password.update'), [
            'current_password' => 'PasswordLama123!',
            'password' => 'PasswordBaru456!',
            'password_confirmation' => 'PasswordBaru456!',
        ]);

        $response->assertRedirect(route('wisatawan.profil.edit'));
        $response->assertSessionHas('password_status');

        $wisatawan->refresh();

        $this->assertTrue(Hash::check('PasswordBaru456!', $wisatawan->password_hash));
        $this->assertFalse(Hash::check('PasswordLama123!', $wisatawan->password_hash));
    }

    public function test_pengelola_can_change_password_when_current_password_is_valid(): void
    {
        $pengelola = $this->createUser([
            'role' => 'pengelola',
            'password_hash' => Hash::make('AdminLama123!'),
        ]);

        $response = $this->actingAs($pengelola)->put(route('pengelola.profil.password.update'), [
            'current_password' => 'AdminLama123!',
            'password' => 'AdminBaru456!',
            'password_confirmation' => 'AdminBaru456!',
        ]);

        $response->assertRedirect(route('pengelola.profil.edit'));
        $response->assertSessionHas('password_status');

        $pengelola->refresh();

        $this->assertTrue(Hash::check('AdminBaru456!', $pengelola->password_hash));
        $this->assertFalse(Hash::check('AdminLama123!', $pengelola->password_hash));
    }

    public function test_password_change_fails_when_current_password_is_invalid_for_both_roles(): void
    {
        $wisatawan = $this->createUser([
            'role' => 'wisatawan',
            'password_hash' => Hash::make('PasswordAsli123!'),
        ]);

        $wisatawanResponse = $this->actingAs($wisatawan)
            ->from(route('wisatawan.profil.edit'))
            ->put(route('wisatawan.profil.password.update'), [
                'current_password' => 'PasswordSalah999!',
                'password' => 'PasswordBaru456!',
                'password_confirmation' => 'PasswordBaru456!',
            ]);

        $wisatawanResponse->assertRedirect(route('wisatawan.profil.edit'));
        $wisatawanResponse->assertSessionHasErrors('current_password');

        $wisatawan->refresh();
        $this->assertTrue(Hash::check('PasswordAsli123!', $wisatawan->password_hash));
        $this->assertFalse(Hash::check('PasswordBaru456!', $wisatawan->password_hash));

        $pengelola = $this->createUser([
            'role' => 'pengelola',
            'password_hash' => Hash::make('AdminAsli123!'),
        ]);

        $pengelolaResponse = $this->actingAs($pengelola)
            ->from(route('pengelola.profil.edit'))
            ->put(route('pengelola.profil.password.update'), [
                'current_password' => 'AdminSalah999!',
                'password' => 'AdminBaru456!',
                'password_confirmation' => 'AdminBaru456!',
            ]);

        $pengelolaResponse->assertRedirect(route('pengelola.profil.edit'));
        $pengelolaResponse->assertSessionHasErrors('current_password');

        $pengelola->refresh();
        $this->assertTrue(Hash::check('AdminAsli123!', $pengelola->password_hash));
        $this->assertFalse(Hash::check('AdminBaru456!', $pengelola->password_hash));
    }
}
