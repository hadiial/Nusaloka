@extends('layouts.wisatawan')

@section('title', 'Profil Saya - Nusaloka')

@section('content')
    <div class="mb-6">
        <h1 class="text-2xl font-bold text-slate-900">Profil Wisatawan</h1>
        <p class="mt-1 text-sm text-slate-600">Kelola informasi akun dan keamanan kata sandi Anda.</p>
    </div>

    @include('partials.profile-forms', [
        'user' => $user,
        'updateProfileRoute' => route('wisatawan.profil.update'),
        'updatePasswordRoute' => route('wisatawan.profil.password.update'),
    ])
@endsection
