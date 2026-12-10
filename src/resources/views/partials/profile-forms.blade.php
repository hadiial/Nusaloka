<div class="space-y-6">
    {{-- Informasi Akun (Read-only) --}}
    <section class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
                <h2 class="text-lg font-semibold text-slate-900">Informasi Akun</h2>
                <p class="text-sm text-slate-500">Identitas akun Anda pada sistem Nusaloka.</p>
            </div>
            <span class="inline-flex items-center rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700 ring-1 ring-inset ring-teal-600/20">
                Role: {{ $user->role }}
            </span>
        </div>

        <dl class="mt-4 grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 text-sm sm:grid-cols-2">
            <div>
                <dt class="font-medium text-slate-500">Username</dt>
                <dd class="mt-1 font-semibold text-slate-900">{{ $user->username }}</dd>
            </div>
            <div>
                <dt class="font-medium text-slate-500">Email</dt>
                <dd class="mt-1 font-semibold text-slate-900">{{ $user->email }}</dd>
            </div>
        </dl>
    </section>

    {{-- Form Ubah Nama & Kontak --}}
    <section class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 class="text-lg font-semibold text-slate-900">Ubah Data Profil</h2>
        <p class="mt-1 text-sm text-slate-500">Perbarui nama lengkap dan nomor kontak Anda.</p>

        @if (session('status'))
            <div class="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                {{ session('status') }}
            </div>
        @endif

        <form method="POST" action="{{ $updateProfileRoute }}" class="mt-5 space-y-4">
            @csrf
            @method('PUT')

            <div>
                <label for="nama" class="block text-sm font-medium text-slate-700">Nama Lengkap</label>
                <input
                    id="nama"
                    type="text"
                    name="nama"
                    value="{{ old('nama', $user->nama) }}"
                    required
                    maxlength="255"
                    class="mt-1 block w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 shadow-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                >
                @error('nama')
                    <p class="mt-1 text-xs text-red-600">{{ $message }}</p>
                @enderror
            </div>

            <div>
                <label for="kontak" class="block text-sm font-medium text-slate-700">Nomor Kontak / HP</label>
                <input
                    id="kontak"
                    type="text"
                    name="kontak"
                    value="{{ old('kontak', $user->kontak) }}"
                    required
                    maxlength="20"
                    placeholder="Contoh: 081234567890"
                    class="mt-1 block w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 shadow-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                >
                @error('kontak')
                    <p class="mt-1 text-xs text-red-600">{{ $message }}</p>
                @enderror
            </div>

            <div class="pt-2">
                <button
                    type="submit"
                    class="inline-flex items-center rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2"
                >
                    Simpan Perubahan
                </button>
            </div>
        </form>
    </section>

    {{-- Form Ganti Password --}}
    <section class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 class="text-lg font-semibold text-slate-900">Ganti Kata Sandi</h2>
        <p class="mt-1 text-sm text-slate-500">Pastikan akun Anda menggunakan kata sandi yang kuat minimal 8 karakter.</p>

        @if (session('password_status'))
            <div class="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                {{ session('password_status') }}
            </div>
        @endif

        <form method="POST" action="{{ $updatePasswordRoute }}" class="mt-5 space-y-4">
            @csrf
            @method('PUT')

            <div>
                <label for="current_password" class="block text-sm font-medium text-slate-700">Kata Sandi Saat Ini</label>
                <input
                    id="current_password"
                    type="password"
                    name="current_password"
                    required
                    autocomplete="current-password"
                    class="mt-1 block w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 shadow-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                >
                @error('current_password')
                    <p class="mt-1 text-xs text-red-600">{{ $message }}</p>
                @enderror
            </div>

            <div>
                <label for="password" class="block text-sm font-medium text-slate-700">Kata Sandi Baru</label>
                <input
                    id="password"
                    type="password"
                    name="password"
                    required
                    minlength="8"
                    autocomplete="new-password"
                    class="mt-1 block w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 shadow-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                >
                @error('password')
                    <p class="mt-1 text-xs text-red-600">{{ $message }}</p>
                @enderror
            </div>

            <div>
                <label for="password_confirmation" class="block text-sm font-medium text-slate-700">Konfirmasi Kata Sandi Baru</label>
                <input
                    id="password_confirmation"
                    type="password"
                    name="password_confirmation"
                    required
                    minlength="8"
                    autocomplete="new-password"
                    class="mt-1 block w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 shadow-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                >
            </div>

            <div class="pt-2">
                <button
                    type="submit"
                    class="inline-flex items-center rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2"
                >
                    Perbarui Kata Sandi
                </button>
            </div>
        </form>
    </section>
</div>
