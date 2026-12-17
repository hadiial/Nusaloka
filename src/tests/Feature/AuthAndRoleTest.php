<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AuthAndRoleTest extends TestCase
{
    use RefreshDatabase;

    private function createUser(array $overrides = []): User
    {
        return User::create(array_merge([
            'nama' => 'Pengguna Uji',
            'username' => 'user_uji_'.uniqid(),
            'email' => 'user_'.uniqid().'@nusaloka.test',
            'kontak' => '081234567890',
            'role' => 'wisatawan',
            'password_hash' => Hash::make('Password123!'),
        ], $overrides));
    }

    public function test_public_registration_always_assigns_wisatawan_role_and_hashes_password(): void
    {
        $response = $this->post(route('register.store'), [
            'nama' => 'Budi Santoso',
            'username' => 'budi_santoso',
            'email' => 'budi@nusaloka.test',
            'kontak' => '081234567890',
            'role' => 'pengelola', // Mencoba memanipulasi role dari request publik
            'password' => 'Rahasia123!',
            'password_confirmation' => 'Rahasia123!',
        ]);

        $response->assertRedirect(route('wisatawan.dashboard'));
        $this->assertAuthenticated();

        $user = User::where('email', 'budi@nusaloka.test')->first();

        $this->assertNotNull($user);
        $this->assertSame('wisatawan', $user->role);
        $this->assertSame('budi_santoso', $user->username);
        $this->assertNotSame('Rahasia123!', $user->password_hash);
        $this->assertTrue(Hash::check('Rahasia123!', $user->password_hash));
    }

    public function test_pengelola_can_login_with_valid_password_hash(): void
    {
        $pengelola = $this->createUser([
            'nama' => 'Admin Pengelola',
            'username' => 'admin_nusaloka',
            'email' => 'admin@nusaloka.test',
            'role' => 'pengelola',
            'password_hash' => Hash::make('PengelolaPass123!'),
        ]);

        $response = $this->post(route('login.attempt'), [
            'login' => 'admin@nusaloka.test',
            'password' => 'PengelolaPass123!',
        ]);

        $response->assertRedirect(route('pengelola.dashboard'));
        $this->assertAuthenticatedAs($pengelola);
    }

    public function test_wisatawan_can_login_with_email_or_username_and_valid_password_hash(): void
    {
        $wisatawan = $this->createUser([
            'nama' => 'Siti Rahma',
            'username' => 'siti_rahma',
            'email' => 'siti@nusaloka.test',
            'role' => 'wisatawan',
            'password_hash' => Hash::make('WisatawanPass123!'),
        ]);

        // Login menggunakan email
        $responseByEmail = $this->post(route('login.attempt'), [
            'login' => 'siti@nusaloka.test',
            'password' => 'WisatawanPass123!',
        ]);

        $responseByEmail->assertRedirect(route('wisatawan.dashboard'));
        $this->assertAuthenticatedAs($wisatawan);

        $this->post(route('logout'));
        $this->assertGuest();

        // Login menggunakan username
        $responseByUsername = $this->post(route('login.attempt'), [
            'login' => 'siti_rahma',
            'password' => 'WisatawanPass123!',
        ]);

        $responseByUsername->assertRedirect(route('wisatawan.dashboard'));
        $this->assertAuthenticatedAs($wisatawan);
    }

    public function test_login_fails_with_invalid_credentials(): void
    {
        $this->createUser([
            'username' => 'pengguna_valid',
            'email' => 'valid@nusaloka.test',
            'role' => 'wisatawan',
            'password_hash' => Hash::make('PasswordBenar123!'),
        ]);

        $wrongPasswordResponse = $this->from(route('login'))->post(route('login.attempt'), [
            'login' => 'valid@nusaloka.test',
            'password' => 'PasswordSalah999!',
        ]);

        $wrongPasswordResponse->assertRedirect(route('login'));
        $wrongPasswordResponse->assertSessionHasErrors('login');
        $this->assertGuest();

        $unknownUserResponse = $this->from(route('login'))->post(route('login.attempt'), [
            'login' => 'tidak_ada@nusaloka.test',
            'password' => 'PasswordBenar123!',
        ]);

        $unknownUserResponse->assertRedirect(route('login'));
        $unknownUserResponse->assertSessionHasErrors('login');
        $this->assertGuest();
    }

    public function test_wisatawan_cannot_access_pengelola_routes(): void
    {
        $wisatawan = $this->createUser([
            'role' => 'wisatawan',
        ]);

        $this->actingAs($wisatawan)->get(route('wisatawan.dashboard'))->assertOk();

        $this->actingAs($wisatawan)->get(route('pengelola.dashboard'))->assertForbidden();
        $this->actingAs($wisatawan)->get(route('pengelola.profil.edit'))->assertForbidden();
        $this->actingAs($wisatawan)->get(route('pengelola.kota.index'))->assertForbidden();
        $this->actingAs($wisatawan)->get(route('pengelola.paket-wisata.index'))->assertForbidden();
        $this->actingAs($wisatawan)->get(route('pengelola.reservasi.index'))->assertForbidden();
    }

    public function test_pengelola_cannot_access_wisatawan_routes(): void
    {
        $pengelola = $this->createUser([
            'role' => 'pengelola',
        ]);

        $this->actingAs($pengelola)->get(route('pengelola.dashboard'))->assertOk();

        $this->actingAs($pengelola)->get(route('wisatawan.dashboard'))->assertForbidden();
        $this->actingAs($pengelola)->get(route('wisatawan.profil.edit'))->assertForbidden();
        $this->actingAs($pengelola)->get(route('wisatawan.reservasi.index'))->assertForbidden();
    }

    public function test_guest_accessing_protected_routes_is_redirected_to_login(): void
    {
        $protectedRoutes = [
            route('pengelola.dashboard'),
            route('pengelola.profil.edit'),
            route('pengelola.kota.index'),
            route('pengelola.reservasi.index'),
            route('wisatawan.dashboard'),
            route('wisatawan.profil.edit'),
            route('wisatawan.reservasi.index'),
        ];

        foreach ($protectedRoutes as $url) {
            $this->get($url)->assertRedirect(route('login'));
        }
    }
}
