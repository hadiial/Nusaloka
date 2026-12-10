@extends('layouts.pengelola')

@section('title', 'Profil Akun Pengelola - Nusaloka')
@section('header', 'Profil Akun Pengelola')

@section('content')
    @include('partials.profile-forms', [
        'user' => $user,
        'updateProfileRoute' => route('pengelola.profil.update'),
        'updatePasswordRoute' => route('pengelola.profil.password.update'),
    ])
@endsection
