@extends('layouts.app')

@section('title', 'Dashboard Pengelola - Nusaloka')

@section('content')
    <div class="card">
        <span class="badge">Role: {{ auth()->user()->role }}</span>
        <h1 style="margin-top: 0.75rem;">Dashboard Pengelola</h1>
        <p class="subtitle">Halaman khusus pengelola untuk mengelola destinasi, paket wisata, dan reservasi.</p>

        <ul class="meta-list">
            <li><strong>Nama:</strong> {{ auth()->user()->nama }}</li>
            <li><strong>Username:</strong> {{ auth()->user()->username }}</li>
            <li><strong>Email:</strong> {{ auth()->user()->email }}</li>
            <li><strong>Kontak:</strong> {{ auth()->user()->kontak ?? '-' }}</li>
        </ul>
    </div>
@endsection
