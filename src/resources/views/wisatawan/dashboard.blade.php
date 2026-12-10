@extends('layouts.app')

@section('title', 'Dashboard Wisatawan - Nusaloka')

@section('content')
    <div class="card">
        <span class="badge">Role: {{ auth()->user()->role }}</span>
        <h1 style="margin-top: 0.75rem;">Dashboard Wisatawan</h1>
        <p class="subtitle">Selamat datang di Nusaloka. Anda dapat menelusuri destinasi dan mengelola reservasi paket wisata Anda.</p>

        <ul class="meta-list">
            <li><strong>Nama:</strong> {{ auth()->user()->nama }}</li>
            <li><strong>Username:</strong> {{ auth()->user()->username }}</li>
            <li><strong>Email:</strong> {{ auth()->user()->email }}</li>
            <li><strong>Kontak:</strong> {{ auth()->user()->kontak ?? '-' }}</li>
        </ul>
    </div>
@endsection
