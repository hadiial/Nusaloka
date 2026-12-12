import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  ApiError,
  apiRequest,
  clearAuthToken,
  getAuthToken,
  resolveMediaUrl,
  setAuthToken,
} from '../utils/api';
import {
  AppRoute,
  Category,
  City,
  Destination,
  DestinationSavePayload,
  Facility,
  PackageSavePayload,
  PaymentMethod,
  Reservation,
  TourGuide,
  TourPackage,
  User,
  UserRole,
} from '../types';

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export interface CatalogPresetFilter {
  keyword?: string;
  cityId?: string;
  categoryId?: string;
}

function routeToPath(route: AppRoute): string {
  switch (route.name) {
    case 'home':
      return '/';
    case 'destinations':
      return '/destinasi';
    case 'destination-detail':
      return `/destinasi/${encodeURIComponent(route.id)}`;
    case 'packages':
      return '/paket';
    case 'package-detail':
      return `/paket/${encodeURIComponent(route.id)}`;
    case 'checkout':
      return `/checkout/${encodeURIComponent(route.reservationId)}`;
    case 'payment-success':
      return `/pembayaran-berhasil/${encodeURIComponent(route.reservationId)}`;
    case 'payment-failed':
      return `/pembayaran-gagal/${encodeURIComponent(route.reservationId)}`;
    case 'my-reservations':
      return '/riwayat-reservasi';
    case 'login':
      return '/login';
    case 'register':
      return '/register';
    case 'admin-dashboard':
      return '/admin/dashboard';
    case 'admin-destinations':
      return '/admin/destinasi';
    case 'admin-packages':
      return '/admin/paket';
    case 'admin-reservations':
      return '/admin/reservasi';
    case 'admin-master':
      return `/admin/master/${route.tab}`;
    case 'admin-reports':
      return '/admin/laporan';
    default:
      return '/';
  }
}

function pathToRoute(pathname: string): AppRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/') return { name: 'home' };
  if (clean === '/destinasi') return { name: 'destinations' };
  const destMatch = clean.match(/^\/destinasi\/([^/]+)$/);
  if (destMatch) return { name: 'destination-detail', id: decodeURIComponent(destMatch[1]) };
  if (clean === '/paket') return { name: 'packages' };
  const pkgMatch = clean.match(/^\/paket\/([^/]+)$/);
  if (pkgMatch) return { name: 'package-detail', id: decodeURIComponent(pkgMatch[1]) };
  const checkoutMatch = clean.match(/^\/checkout\/([^/]+)$/);
  if (checkoutMatch) {
    return { name: 'checkout', reservationId: decodeURIComponent(checkoutMatch[1]) };
  }
  const successMatch = clean.match(/^\/pembayaran-berhasil\/([^/]+)$/);
  if (successMatch) {
    return { name: 'payment-success', reservationId: decodeURIComponent(successMatch[1]) };
  }
  const failedMatch = clean.match(/^\/pembayaran-gagal\/([^/]+)$/);
  if (failedMatch) {
    return { name: 'payment-failed', reservationId: decodeURIComponent(failedMatch[1]) };
  }
  if (clean === '/riwayat-reservasi' || clean === '/wisatawan/reservasi') {
    return { name: 'my-reservations' };
  }
  if (clean === '/login') return { name: 'login' };
  if (clean === '/register') return { name: 'register' };
  if (clean === '/admin' || clean === '/admin/dashboard' || clean === '/pengelola/dashboard') {
    return { name: 'admin-dashboard' };
  }
  if (clean === '/admin/destinasi' || clean === '/pengelola/destinasi') {
    return { name: 'admin-destinations' };
  }
  if (clean === '/admin/paket' || clean === '/pengelola/paket') {
    return { name: 'admin-packages' };
  }
  if (clean === '/admin/reservasi' || clean === '/pengelola/reservasi') {
    return { name: 'admin-reservations' };
  }
  if (clean === '/admin/laporan' || clean === '/pengelola/laporan') {
    return { name: 'admin-reports' };
  }
  const masterMatch = clean.match(
    /^\/(?:admin|pengelola)\/master\/(kota|kategori|fasilitas|tour-guide)$/,
  );
  if (masterMatch) {
    return {
      name: 'admin-master',
      tab: masterMatch[1] as 'kota' | 'kategori' | 'fasilitas' | 'tour-guide',
    };
  }
  return { name: 'home' };
}

interface RawUser {
  id: number | string;
  nama: string;
  username: string;
  email: string;
  kontak?: string | null;
  role: UserRole;
}

interface RawDestination {
  id: number | string;
  kota_id: number | string;
  kategori_id: number | string;
  nama: string;
  alamat: string;
  link_gmaps?: string | null;
  deskripsi?: string | null;
  htm: number | string;
  rating?: number | string | null;
  created_at?: string;
  paket_wisata_count?: number;
  fasilitas?: Array<{ id: number | string }>;
  foto?: Array<{
    id: number | string;
    tempat_wisata_id?: number | string;
    url_foto: string;
    keterangan?: string | null;
  }>;
}

interface RawPackage {
  id: number | string;
  pengelola_id: number | string;
  tour_guide_id: number | string;
  nama_paket: string;
  deskripsi?: string | null;
  harga_satuan: number | string;
  kuota_total: number | string;
  sisa_kuota: number | string;
  tanggal_mulai: string;
  tanggal_selesai: string;
  reservasi_count?: number;
  created_at?: string;
  destinasi?: Array<{
    id: number | string;
    pivot?: { urutan?: number | string };
  }>;
}

interface RawReservation {
  id: number | string;
  wisatawan_id: number | string;
  paket_wisata_id: number | string;
  kuantitas: number | string;
  tanggal_kunjungan: string;
  harga_satuan: number | string;
  total: number | string;
  status_reservasi: 'pending' | 'confirmed' | 'cancelled';
  created_at?: string;
  wisatawan?: {
    id: number | string;
    nama: string;
    email: string;
    kontak?: string | null;
    username?: string;
  };
  pembayaran_simulasi?: {
    id: number | string;
    reservasi_id: number | string;
    metode_simulasi: PaymentMethod;
    nominal: number | string;
    status_pembayaran: 'berhasil' | 'gagal';
    waktu_bayar?: string | null;
  } | null;
}

interface AppContextValue {
  route: AppRoute;
  navigate: (nextRoute: AppRoute) => void;
  currentUser: User | null;
  authLoading: boolean;
  cities: City[];
  citiesLoading: boolean;
  citiesError: string | null;
  refreshCities: () => Promise<void>;
  categories: Category[];
  categoriesLoading: boolean;
  categoriesError: string | null;
  refreshCategories: () => Promise<void>;
  facilities: Facility[];
  facilitiesLoading: boolean;
  facilitiesError: string | null;
  refreshFacilities: () => Promise<void>;
  guides: TourGuide[];
  guidesLoading: boolean;
  guidesError: string | null;
  refreshGuides: () => Promise<void>;
  destinations: Destination[];
  destinationsLoading: boolean;
  destinationsError: string | null;
  refreshDestinations: () => Promise<void>;
  packages: TourPackage[];
  packagesLoading: boolean;
  packagesError: string | null;
  refreshPackages: () => Promise<void>;
  reservations: Reservation[];
  reservationsLoading: boolean;
  reservationsError: string | null;
  refreshReservations: () => Promise<void>;

  catalogPreset: CatalogPresetFilter | null;
  setCatalogPreset: (preset: CatalogPresetFilter | null) => void;

  authModalOpen: boolean;
  authRedirectTarget: AppRoute | null;
  openAuthModal: (redirectAfter?: AppRoute) => void;
  closeAuthModal: () => void;

  profileModalOpen: boolean;
  openProfileModal: () => void;
  closeProfileModal: () => void;

  login: (
    identifier: string,
    password: string,
  ) => Promise<{
    ok: boolean;
    error?: string;
    fieldErrors?: Record<string, string[]>;
    user?: User;
  }>;
  registerTourist: (payload: {
    nama: string;
    username: string;
    email: string;
    kontak: string | null;
    password: string;
    password_confirmation: string;
  }) => Promise<{
    ok: boolean;
    error?: string;
    fieldErrors?: Record<string, string[]>;
    user?: User;
  }>;
  updateProfile: (payload: {
    nama: string;
    kontak: string;
  }) => Promise<{
    ok: boolean;
    error?: string;
    fieldErrors?: Record<string, string[]>;
    user?: User;
  }>;
  updatePassword: (payload: {
    current_password: string;
    password: string;
    password_confirmation: string;
  }) => Promise<{
    ok: boolean;
    error?: string;
    fieldErrors?: Record<string, string[]>;
  }>;
  logout: () => Promise<void>;

  getCity: (id: string) => City | undefined;
  getCategory: (id: string) => Category | undefined;
  getFacility: (id: string) => Facility | undefined;
  getGuide: (id: string) => TourGuide | undefined;
  getDestination: (id: string) => Destination | undefined;
  getPackage: (id: string) => TourPackage | undefined;
  getReservation: (id: string) => Reservation | undefined;

  createReservation: (payload: {
    paket_wisata_id: string;
    tanggal_kunjungan: string;
    kuantitas: number;
  }) => Promise<{ ok: boolean; reservation?: Reservation; error?: string }>;
  confirmReservationPayment: (
    reservationId: string,
    method: PaymentMethod,
  ) => Promise<{ ok: boolean; reservation?: Reservation; error?: string }>;
  failReservationPayment: (
    reservationId: string,
    method: PaymentMethod,
  ) => Promise<{ ok: boolean; reservation?: Reservation; error?: string }>;
  cancelReservation: (reservationId: string) => Promise<{ ok: boolean; error?: string }>;

  saveDestination: (dest: DestinationSavePayload) => Promise<{
    ok: boolean;
    error?: string;
    fieldErrors?: Record<string, string[]>;
  }>;
  deleteDestination: (id: string) => Promise<{ ok: boolean; error?: string }>;

  savePackage: (pkg: PackageSavePayload) => Promise<{
    ok: boolean;
    error?: string;
    fieldErrors?: Record<string, string[]>;
  }>;
  deletePackage: (id: string) => Promise<{ ok: boolean; error?: string }>;

  saveCity: (city: { id?: string; nama_kota: string }) => Promise<{
    ok: boolean;
    error?: string;
    fieldErrors?: Record<string, string[]>;
  }>;
  deleteCity: (id: string) => Promise<{ ok: boolean; error?: string }>;

  saveCategory: (cat: { id?: string; nama_kategori: string }) => Promise<{
    ok: boolean;
    error?: string;
    fieldErrors?: Record<string, string[]>;
  }>;
  deleteCategory: (id: string) => Promise<{ ok: boolean; error?: string }>;

  saveFacility: (fac: { id?: string; nama_fasilitas: string }) => Promise<{
    ok: boolean;
    error?: string;
    fieldErrors?: Record<string, string[]>;
  }>;
  deleteFacility: (id: string) => Promise<{ ok: boolean; error?: string }>;

  saveGuide: (guide: { id?: string; nama: string; kontak: string | null }) => Promise<{
    ok: boolean;
    error?: string;
    fieldErrors?: Record<string, string[]>;
  }>;
  deleteGuide: (id: string) => Promise<{ ok: boolean; error?: string }>;

  toasts: ToastItem[];
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined' ? pathToRoute(window.location.pathname) : { name: 'home' },
  );
  const [catalogPreset, setCatalogPreset] = useState<CatalogPresetFilter | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authRedirectTarget, setAuthRedirectTarget] = useState<AppRoute | null>(null);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(() => Boolean(getAuthToken()));

  const [cities, setCities] = useState<City[]>([]);
  const [citiesLoading, setCitiesLoading] = useState<boolean>(true);
  const [citiesError, setCitiesError] = useState<string | null>(null);

  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState<boolean>(true);
  const [categoriesError, setCategoriesError] = useState<string | null>(null);

  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [facilitiesLoading, setFacilitiesLoading] = useState<boolean>(true);
  const [facilitiesError, setFacilitiesError] = useState<string | null>(null);

  const [guides, setGuides] = useState<TourGuide[]>([]);
  const [guidesLoading, setGuidesLoading] = useState<boolean>(true);
  const [guidesError, setGuidesError] = useState<string | null>(null);

  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [destinationsLoading, setDestinationsLoading] = useState<boolean>(true);
  const [destinationsError, setDestinationsError] = useState<string | null>(null);

  const [packages, setPackages] = useState<TourPackage[]>([]);
  const [packagesLoading, setPackagesLoading] = useState<boolean>(true);
  const [packagesError, setPackagesError] = useState<string | null>(null);

  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [reservationsLoading, setReservationsLoading] = useState<boolean>(false);
  const [reservationsError, setReservationsError] = useState<string | null>(null);

  // Bersihkan sisa cache mock lama dari localStorage bila masih ada
  useEffect(() => {
    try {
      Object.keys(localStorage).forEach((key) => {
        if (key.startsWith('nusaloka_app_state_')) {
          localStorage.removeItem(key);
        }
      });
    } catch {
      // ignore storage errors
    }
  }, []);

  // Sinkronisasi tombol Back/Forward browser
  useEffect(() => {
    const handlePopState = () => {
      setRoute(pathToRoute(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const normalizeUser = (raw: RawUser): User => ({
    id: String(raw.id),
    nama: raw.nama,
    username: raw.username,
    email: raw.email,
    kontak: raw.kontak ?? null,
    role: raw.role,
  });

  const normalizeCity = (raw: {
    id: number | string;
    nama_kota: string;
    tempat_wisata_count?: number;
  }): City => ({
    id: String(raw.id),
    nama_kota: raw.nama_kota,
    tempat_wisata_count: raw.tempat_wisata_count ?? 0,
  });

  const normalizeCategory = (raw: {
    id: number | string;
    nama_kategori: string;
    tempat_wisata_count?: number;
  }): Category => ({
    id: String(raw.id),
    nama_kategori: raw.nama_kategori,
    tempat_wisata_count: raw.tempat_wisata_count ?? 0,
  });

  const normalizeFacility = (raw: {
    id: number | string;
    nama_fasilitas: string;
    tempat_wisata_count?: number;
  }): Facility => ({
    id: String(raw.id),
    nama_fasilitas: raw.nama_fasilitas,
    tempat_wisata_count: raw.tempat_wisata_count ?? 0,
  });

  const normalizeGuide = (raw: {
    id: number | string;
    nama: string;
    kontak?: string | null;
    paket_wisata_count?: number;
  }): TourGuide => ({
    id: String(raw.id),
    nama: raw.nama,
    kontak: raw.kontak ?? null,
    paket_wisata_count: raw.paket_wisata_count ?? 0,
  });

  const normalizeDestination = (raw: RawDestination): Destination => ({
    id: String(raw.id),
    kota_id: String(raw.kota_id),
    kategori_id: String(raw.kategori_id),
    nama: raw.nama,
    alamat: raw.alamat,
    link_gmaps: raw.link_gmaps ?? null,
    deskripsi: raw.deskripsi ?? null,
    htm: Number(raw.htm ?? 0),
    rating:
      raw.rating !== null && raw.rating !== undefined && raw.rating !== ''
        ? Number(raw.rating)
        : null,
    fasilitas_ids: (raw.fasilitas ?? []).map((f) => String(f.id)),
    foto: (raw.foto ?? []).map((p) => ({
      id: String(p.id),
      tempat_wisata_id: p.tempat_wisata_id !== undefined ? String(p.tempat_wisata_id) : undefined,
      url_foto: resolveMediaUrl(p.url_foto),
      keterangan: p.keterangan ?? null,
    })),
    paket_wisata_count: raw.paket_wisata_count ?? 0,
    created_at: raw.created_at,
  });

  const normalizePackage = (raw: RawPackage): TourPackage => ({
    id: String(raw.id),
    pengelola_id: String(raw.pengelola_id),
    tour_guide_id: String(raw.tour_guide_id),
    nama_paket: raw.nama_paket,
    deskripsi: raw.deskripsi ?? null,
    harga_satuan: Number(raw.harga_satuan ?? 0),
    kuota_total: Number(raw.kuota_total ?? 0),
    sisa_kuota: Number(raw.sisa_kuota ?? 0),
    tanggal_mulai: String(raw.tanggal_mulai ?? '').slice(0, 10),
    tanggal_selesai: String(raw.tanggal_selesai ?? '').slice(0, 10),
    destinasi: (raw.destinasi ?? [])
      .map((d, idx) => ({
        tempat_wisata_id: String(d.id),
        urutan: Number(d.pivot?.urutan ?? idx + 1),
      }))
      .sort((a, b) => a.urutan - b.urutan),
    reservasi_count: raw.reservasi_count ?? 0,
    created_at: raw.created_at,
  });

  const normalizeReservation = (raw: RawReservation): Reservation => ({
    id: String(raw.id),
    wisatawan_id: String(raw.wisatawan_id),
    paket_wisata_id: String(raw.paket_wisata_id),
    kuantitas: Number(raw.kuantitas ?? 0),
    tanggal_kunjungan: String(raw.tanggal_kunjungan ?? '').slice(0, 10),
    harga_satuan: Number(raw.harga_satuan ?? 0),
    total: Number(raw.total ?? 0),
    status_reservasi: raw.status_reservasi,
    created_at: raw.created_at,
    wisatawan: raw.wisatawan
      ? {
          id: String(raw.wisatawan.id),
          nama: raw.wisatawan.nama,
          email: raw.wisatawan.email,
          kontak: raw.wisatawan.kontak ?? null,
          username: raw.wisatawan.username,
        }
      : undefined,
    pembayaran_simulasi: raw.pembayaran_simulasi
      ? {
          id: String(raw.pembayaran_simulasi.id),
          reservasi_id: String(raw.pembayaran_simulasi.reservasi_id),
          metode_simulasi: raw.pembayaran_simulasi.metode_simulasi,
          nominal: Number(raw.pembayaran_simulasi.nominal ?? 0),
          status_pembayaran: raw.pembayaran_simulasi.status_pembayaran,
          waktu_bayar: raw.pembayaran_simulasi.waktu_bayar ?? null,
        }
      : null,
  });

  const refreshCities = useCallback(async () => {
    setCitiesLoading(true);
    setCitiesError(null);
    try {
      const res = await apiRequest<{
        data: Array<{ id: number | string; nama_kota: string; tempat_wisata_count?: number }>;
      }>('/kota');
      setCities((res.data ?? []).map(normalizeCity));
    } catch (err) {
      setCitiesError(err instanceof ApiError ? err.message : 'Gagal memuat data kota dari server.');
    } finally {
      setCitiesLoading(false);
    }
  }, []);

  const refreshCategories = useCallback(async () => {
    setCategoriesLoading(true);
    setCategoriesError(null);
    try {
      const res = await apiRequest<{
        data: Array<{ id: number | string; nama_kategori: string; tempat_wisata_count?: number }>;
      }>('/kategori');
      setCategories((res.data ?? []).map(normalizeCategory));
    } catch (err) {
      setCategoriesError(
        err instanceof ApiError ? err.message : 'Gagal memuat data kategori dari server.',
      );
    } finally {
      setCategoriesLoading(false);
    }
  }, []);

  const refreshFacilities = useCallback(async () => {
    setFacilitiesLoading(true);
    setFacilitiesError(null);
    try {
      const res = await apiRequest<{
        data: Array<{ id: number | string; nama_fasilitas: string; tempat_wisata_count?: number }>;
      }>('/fasilitas');
      setFacilities((res.data ?? []).map(normalizeFacility));
    } catch (err) {
      setFacilitiesError(
        err instanceof ApiError ? err.message : 'Gagal memuat data fasilitas dari server.',
      );
    } finally {
      setFacilitiesLoading(false);
    }
  }, []);

  const refreshGuides = useCallback(async () => {
    setGuidesLoading(true);
    setGuidesError(null);
    try {
      const res = await apiRequest<{
        data: Array<{
          id: number | string;
          nama: string;
          kontak?: string | null;
          paket_wisata_count?: number;
        }>;
      }>('/tour-guides');
      setGuides((res.data ?? []).map(normalizeGuide));
    } catch (err) {
      setGuidesError(
        err instanceof ApiError ? err.message : 'Gagal memuat data tour guide dari server.',
      );
    } finally {
      setGuidesLoading(false);
    }
  }, []);

  const refreshDestinations = useCallback(async () => {
    setDestinationsLoading(true);
    setDestinationsError(null);
    try {
      const res = await apiRequest<{ data: RawDestination[] }>('/tempat-wisata');
      setDestinations((res.data ?? []).map(normalizeDestination));
    } catch (err) {
      setDestinationsError(
        err instanceof ApiError ? err.message : 'Gagal memuat data tempat wisata dari server.',
      );
    } finally {
      setDestinationsLoading(false);
    }
  }, []);

  const refreshPackages = useCallback(async () => {
    setPackagesLoading(true);
    setPackagesError(null);
    try {
      const res = await apiRequest<{ data: RawPackage[] }>('/paket-wisata');
      setPackages((res.data ?? []).map(normalizePackage));
    } catch (err) {
      setPackagesError(
        err instanceof ApiError ? err.message : 'Gagal memuat data paket wisata dari server.',
      );
    } finally {
      setPackagesLoading(false);
    }
  }, []);

  const refreshReservations = useCallback(async () => {
    if (!getAuthToken()) {
      setReservations([]);
      setReservationsError(null);
      setReservationsLoading(false);
      return;
    }
    setReservationsLoading(true);
    setReservationsError(null);
    try {
      const res = await apiRequest<{ data: RawReservation[] }>('/reservasi');
      setReservations((res.data ?? []).map(normalizeReservation));
    } catch (err) {
      setReservationsError(
        err instanceof ApiError ? err.message : 'Gagal memuat data reservasi dari server.',
      );
    } finally {
      setReservationsLoading(false);
    }
  }, []);

  const refreshAuth = useCallback(async () => {
    const token = getAuthToken();
    if (!token) {
      setCurrentUser(null);
      setReservations([]);
      setAuthLoading(false);
      return;
    }
    setAuthLoading(true);
    try {
      const res = await apiRequest<{ user: RawUser }>('/auth/me');
      setCurrentUser(normalizeUser(res.user));
    } catch {
      clearAuthToken();
      setCurrentUser(null);
      setReservations([]);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  // Muat katalog publik & pulihkan sesi user saat aplikasi dibuka
  useEffect(() => {
    void refreshAuth();
    void refreshCities();
    void refreshCategories();
    void refreshFacilities();
    void refreshGuides();
    void refreshDestinations();
    void refreshPackages();
  }, [
    refreshAuth,
    refreshCities,
    refreshCategories,
    refreshFacilities,
    refreshGuides,
    refreshDestinations,
    refreshPackages,
  ]);

  // Muat reservasi hanya saat user terautentikasi
  useEffect(() => {
    if (currentUser) {
      void refreshReservations();
    } else {
      setReservations([]);
      setReservationsError(null);
    }
  }, [currentUser, refreshReservations]);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const navigate = (nextRoute: AppRoute) => {
    setRoute(nextRoute);
    if (typeof window !== 'undefined') {
      const nextPath = routeToPath(nextRoute);
      if (window.location.pathname !== nextPath) {
        window.history.pushState({}, '', nextPath);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const openAuthModal = (redirectAfter?: AppRoute) => {
    setAuthModalOpen(false);
    setAuthRedirectTarget(null);
    navigate({ name: 'login', redirectAfter });
  };

  const closeAuthModal = () => {
    setAuthModalOpen(false);
    setAuthRedirectTarget(null);
  };

  const openProfileModal = () => setProfileModalOpen(true);
  const closeProfileModal = () => setProfileModalOpen(false);

  const login = async (identifier: string, password: string) => {
    try {
      const res = await apiRequest<{ message: string; token: string; user: RawUser }>(
        '/auth/login',
        {
          method: 'POST',
          body: JSON.stringify({
            login: identifier.trim(),
            password,
          }),
        },
      );
      setAuthToken(res.token);
      const user = normalizeUser(res.user);
      setCurrentUser(user);
      showToast(res.message || `Selamat datang kembali, ${user.nama}!`, 'success');
      return { ok: true, user };
    } catch (err) {
      if (err instanceof ApiError) {
        return { ok: false, error: err.message, fieldErrors: err.errors };
      }
      return { ok: false, error: 'Gagal menghubungi server autentikasi.' };
    }
  };

  const registerTourist = async (payload: {
    nama: string;
    username: string;
    email: string;
    kontak: string | null;
    password: string;
    password_confirmation: string;
  }) => {
    try {
      const res = await apiRequest<{ message: string; token: string; user: RawUser }>(
        '/auth/register',
        {
          method: 'POST',
          body: JSON.stringify({
            nama: payload.nama.trim(),
            username: payload.username.trim(),
            email: payload.email.trim(),
            kontak: payload.kontak && payload.kontak.trim() !== '' ? payload.kontak.trim() : null,
            password: payload.password,
            password_confirmation: payload.password_confirmation,
          }),
        },
      );
      setAuthToken(res.token);
      const user = normalizeUser(res.user);
      setCurrentUser(user);
      showToast(res.message || 'Akun wisatawan berhasil dibuat dan Anda sudah masuk.', 'success');
      return { ok: true, user };
    } catch (err) {
      if (err instanceof ApiError) {
        return { ok: false, error: err.message, fieldErrors: err.errors };
      }
      return { ok: false, error: 'Pendaftaran gagal. Silakan coba lagi.' };
    }
  };

  const updateProfile = async (payload: { nama: string; kontak: string }) => {
    try {
      const res = await apiRequest<{ message: string; user: RawUser }>('/profil', {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      const updated = normalizeUser(res.user);
      setCurrentUser(updated);
      showToast(res.message || 'Data profil berhasil diperbarui.', 'success');
      return { ok: true, user: updated };
    } catch (err) {
      if (err instanceof ApiError) {
        return { ok: false, error: err.message, fieldErrors: err.errors };
      }
      return { ok: false, error: 'Gagal memperbarui profil.' };
    }
  };

  const updatePassword = async (payload: {
    current_password: string;
    password: string;
    password_confirmation: string;
  }) => {
    try {
      const res = await apiRequest<{ message: string }>('/profil/password', {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      showToast(res.message || 'Kata sandi berhasil diperbarui.', 'success');
      return { ok: true };
    } catch (err) {
      if (err instanceof ApiError) {
        return { ok: false, error: err.message, fieldErrors: err.errors };
      }
      return { ok: false, error: 'Gagal memperbarui kata sandi.' };
    }
  };

  const logout = async () => {
    try {
      await apiRequest<{ message: string }>('/auth/logout', { method: 'POST' });
    } catch {
      // tetap bersihkan token lokal meski server tidak merespons
    } finally {
      clearAuthToken();
      setCurrentUser(null);
      setReservations([]);
      setProfileModalOpen(false);
      showToast('Anda telah keluar dari akun.', 'info');
      navigate({ name: 'home' });
    }
  };

  const getCity = (id: string) => cities.find((c) => c.id === id);
  const getCategory = (id: string) => categories.find((c) => c.id === id);
  const getFacility = (id: string) => facilities.find((f) => f.id === id);
  const getGuide = (id: string) => guides.find((g) => g.id === id);
  const getDestination = (id: string) => destinations.find((d) => d.id === id);
  const getPackage = (id: string) => packages.find((p) => p.id === id);
  const getReservation = (id: string) => reservations.find((r) => r.id === id);

  const createReservation = async (payload: {
    paket_wisata_id: string;
    tanggal_kunjungan: string;
    kuantitas: number;
  }) => {
    if (!currentUser) {
      return { ok: false, error: 'Silakan login terlebih dahulu untuk melakukan pemesanan.' };
    }

    try {
      const res = await apiRequest<{ message: string; data: RawReservation }>('/reservasi', {
        method: 'POST',
        body: JSON.stringify({
          paket_wisata_id: Number(payload.paket_wisata_id),
          tanggal_kunjungan: payload.tanggal_kunjungan,
          kuantitas: payload.kuantitas,
        }),
      });
      const created = normalizeReservation(res.data);
      setReservations((prev) => [created, ...prev]);
      setReservationsError(null);
      void refreshPackages();
      showToast(res.message || 'Reservasi berhasil dibuat.', 'success');
      return { ok: true, reservation: created };
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Gagal membuat reservasi.';
      showToast(message, 'error');
      return { ok: false, error: message };
    }
  };

  const confirmReservationPayment = async (reservationId: string, method: PaymentMethod) => {
    try {
      const res = await apiRequest<{ message: string; data: RawReservation }>(
        `/reservasi/${encodeURIComponent(reservationId)}/bayar`,
        {
          method: 'POST',
          body: JSON.stringify({
            metode_simulasi: method,
            status_pembayaran: 'berhasil',
          }),
        },
      );
      const updated = normalizeReservation(res.data);
      setReservations((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      showToast(
        res.message || 'Pembayaran simulasi berhasil! Reservasi telah dikonfirmasi.',
        'success',
      );
      return { ok: true, reservation: updated };
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Gagal memproses pembayaran.';
      showToast(message, 'error');
      return { ok: false, error: message };
    }
  };

  const failReservationPayment = async (reservationId: string, method: PaymentMethod) => {
    try {
      const res = await apiRequest<{ message: string; data: RawReservation }>(
        `/reservasi/${encodeURIComponent(reservationId)}/bayar`,
        {
          method: 'POST',
          body: JSON.stringify({
            metode_simulasi: method,
            status_pembayaran: 'gagal',
          }),
        },
      );
      const updated = normalizeReservation(res.data);
      setReservations((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      showToast(
        res.message || 'Simulasi pembayaran gagal. Anda dapat mencoba bayar lagi.',
        'error',
      );
      return { ok: true, reservation: updated };
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : 'Gagal mencatat simulasi pembayaran gagal.';
      showToast(message, 'error');
      return { ok: false, error: message };
    }
  };

  const cancelReservation = async (reservationId: string) => {
    try {
      const res = await apiRequest<{ message: string; data: RawReservation }>(
        `/reservasi/${encodeURIComponent(reservationId)}/batal`,
        { method: 'POST' },
      );
      const updated = normalizeReservation(res.data);
      setReservations((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      void refreshPackages();
      showToast(
        res.message || 'Reservasi dibatalkan dan kuota paket telah dikembalikan.',
        'info',
      );
      return { ok: true };
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Gagal membatalkan reservasi.';
      showToast(message, 'error');
      return { ok: false, error: message };
    }
  };

  const saveDestination = async (dest: DestinationSavePayload) => {
    const formData = new FormData();
    formData.append('kota_id', dest.kota_id);
    formData.append('kategori_id', dest.kategori_id);
    formData.append('nama', dest.nama.trim());
    formData.append('alamat', dest.alamat.trim());
    if (dest.link_gmaps && dest.link_gmaps.trim() !== '') {
      formData.append('link_gmaps', dest.link_gmaps.trim());
    }
    if (dest.deskripsi && dest.deskripsi.trim() !== '') {
      formData.append('deskripsi', dest.deskripsi.trim());
    }
    formData.append('htm', String(dest.htm));
    if (dest.rating !== null && !Number.isNaN(dest.rating)) {
      formData.append('rating', String(dest.rating));
    }

    dest.fasilitas_ids.forEach((fid) => {
      formData.append('fasilitas[]', fid);
    });

    (dest.existing_foto ?? []).forEach((item, idx) => {
      formData.append(`existing_foto[${idx}][id]`, item.id);
      formData.append(`existing_foto[${idx}][keterangan]`, item.keterangan ?? '');
    });

    (dest.deleted_foto_ids ?? []).forEach((fid) => {
      formData.append('deleted_foto_ids[]', fid);
    });

    (dest.new_foto_files ?? []).forEach((item, idx) => {
      formData.append(`foto[${idx}]`, item.file);
      formData.append(`keterangan_foto[${idx}]`, item.keterangan);
    });

    (dest.new_foto_urls ?? []).forEach((item, idx) => {
      formData.append(`foto_urls[${idx}][url_foto]`, item.url_foto);
      formData.append(`foto_urls[${idx}][keterangan]`, item.keterangan ?? '');
    });

    try {
      if (dest.id) {
        formData.append('_method', 'PUT');
        const res = await apiRequest<{ message: string; data: RawDestination }>(
          `/tempat-wisata/${encodeURIComponent(dest.id)}`,
          { method: 'POST', body: formData },
        );
        const updated = normalizeDestination(res.data);
        setDestinations((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
        showToast(res.message || 'Destinasi wisata berhasil diperbarui.', 'success');
      } else {
        const res = await apiRequest<{ message: string; data: RawDestination }>('/tempat-wisata', {
          method: 'POST',
          body: formData,
        });
        const created = normalizeDestination(res.data);
        setDestinations((prev) => [created, ...prev]);
        showToast(res.message || 'Destinasi wisata baru berhasil ditambahkan.', 'success');
      }
      setDestinationsError(null);
      void refreshCities();
      void refreshCategories();
      void refreshFacilities();
      return { ok: true };
    } catch (err) {
      if (err instanceof ApiError) {
        showToast(err.message, 'error');
        return { ok: false, error: err.message, fieldErrors: err.errors };
      }
      const message = 'Terjadi kesalahan saat menyimpan data tempat wisata.';
      showToast(message, 'error');
      return { ok: false, error: message };
    }
  };

  const deleteDestination = async (id: string) => {
    try {
      const res = await apiRequest<{ message: string }>(
        `/tempat-wisata/${encodeURIComponent(id)}`,
        { method: 'DELETE' },
      );
      setDestinations((prev) => prev.filter((d) => d.id !== id));
      showToast(res.message || 'Destinasi wisata telah dihapus.', 'info');
      void refreshCities();
      void refreshCategories();
      void refreshFacilities();
      return { ok: true };
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : 'Gagal menghapus data tempat wisata.';
      showToast(message, 'error');
      return { ok: false, error: message };
    }
  };

  const savePackage = async (pkg: PackageSavePayload) => {
    const bodyPayload = {
      tour_guide_id: Number(pkg.tour_guide_id),
      nama_paket: pkg.nama_paket.trim(),
      deskripsi: pkg.deskripsi && pkg.deskripsi.trim() !== '' ? pkg.deskripsi.trim() : null,
      harga_satuan: pkg.harga_satuan,
      kuota_total: pkg.kuota_total,
      tanggal_mulai: pkg.tanggal_mulai,
      tanggal_selesai: pkg.tanggal_selesai,
      destinasi: pkg.destinasi.map((d, idx) => ({
        tempat_wisata_id: Number(d.tempat_wisata_id),
        urutan: idx + 1,
      })),
    };

    try {
      if (pkg.id) {
        const res = await apiRequest<{ message: string; data: RawPackage }>(
          `/paket-wisata/${encodeURIComponent(pkg.id)}`,
          { method: 'PUT', body: JSON.stringify(bodyPayload) },
        );
        const updated = normalizePackage(res.data);
        setPackages((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
        showToast(res.message || 'Paket wisata berhasil diperbarui.', 'success');
      } else {
        const res = await apiRequest<{ message: string; data: RawPackage }>('/paket-wisata', {
          method: 'POST',
          body: JSON.stringify(bodyPayload),
        });
        const created = normalizePackage(res.data);
        setPackages((prev) => [created, ...prev]);
        showToast(res.message || 'Paket wisata baru berhasil ditambahkan.', 'success');
      }
      setPackagesError(null);
      void refreshGuides();
      void refreshDestinations();
      return { ok: true };
    } catch (err) {
      if (err instanceof ApiError) {
        showToast(err.message, 'error');
        return { ok: false, error: err.message, fieldErrors: err.errors };
      }
      const message = 'Terjadi kesalahan saat menyimpan paket wisata.';
      showToast(message, 'error');
      return { ok: false, error: message };
    }
  };

  const deletePackage = async (id: string) => {
    try {
      const res = await apiRequest<{ message: string }>(
        `/paket-wisata/${encodeURIComponent(id)}`,
        { method: 'DELETE' },
      );
      setPackages((prev) => prev.filter((p) => p.id !== id));
      showToast(res.message || 'Paket wisata telah dihapus.', 'info');
      void refreshGuides();
      void refreshDestinations();
      return { ok: true };
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Gagal menghapus paket wisata.';
      showToast(message, 'error');
      return { ok: false, error: message };
    }
  };

  const saveCity = async (city: { id?: string; nama_kota: string }) => {
    const payload = { nama_kota: city.nama_kota.trim() };
    try {
      if (city.id) {
        const res = await apiRequest<{
          message: string;
          data: { id: number | string; nama_kota: string; tempat_wisata_count?: number };
        }>(`/kota/${encodeURIComponent(city.id)}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        const updated = normalizeCity(res.data);
        setCities((prev) =>
          prev
            .map((c) => (c.id === updated.id ? updated : c))
            .sort((a, b) => a.nama_kota.localeCompare(b.nama_kota)),
        );
        showToast(res.message || 'Data kota berhasil diperbarui.', 'success');
      } else {
        const res = await apiRequest<{
          message: string;
          data: { id: number | string; nama_kota: string; tempat_wisata_count?: number };
        }>('/kota', { method: 'POST', body: JSON.stringify(payload) });
        const created = normalizeCity(res.data);
        setCities((prev) =>
          [...prev, created].sort((a, b) => a.nama_kota.localeCompare(b.nama_kota)),
        );
        showToast(res.message || 'Kota baru berhasil ditambahkan.', 'success');
      }
      setCitiesError(null);
      return { ok: true };
    } catch (err) {
      if (err instanceof ApiError) {
        showToast(err.message, 'error');
        return { ok: false, error: err.message, fieldErrors: err.errors };
      }
      const message = 'Terjadi kesalahan saat menyimpan data kota.';
      showToast(message, 'error');
      return { ok: false, error: message };
    }
  };

  const deleteCity = async (id: string) => {
    try {
      const res = await apiRequest<{ message: string }>(`/kota/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      setCities((prev) => prev.filter((c) => c.id !== id));
      showToast(res.message || 'Data kota berhasil dihapus.', 'info');
      return { ok: true };
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Gagal menghapus data kota.';
      showToast(message, 'error');
      return { ok: false, error: message };
    }
  };

  const saveCategory = async (cat: { id?: string; nama_kategori: string }) => {
    const payload = { nama_kategori: cat.nama_kategori.trim() };
    try {
      if (cat.id) {
        const res = await apiRequest<{
          message: string;
          data: { id: number | string; nama_kategori: string; tempat_wisata_count?: number };
        }>(`/kategori/${encodeURIComponent(cat.id)}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        const updated = normalizeCategory(res.data);
        setCategories((prev) =>
          prev
            .map((c) => (c.id === updated.id ? updated : c))
            .sort((a, b) => a.nama_kategori.localeCompare(b.nama_kategori)),
        );
        showToast(res.message || 'Data kategori berhasil diperbarui.', 'success');
      } else {
        const res = await apiRequest<{
          message: string;
          data: { id: number | string; nama_kategori: string; tempat_wisata_count?: number };
        }>('/kategori', { method: 'POST', body: JSON.stringify(payload) });
        const created = normalizeCategory(res.data);
        setCategories((prev) =>
          [...prev, created].sort((a, b) => a.nama_kategori.localeCompare(b.nama_kategori)),
        );
        showToast(res.message || 'Kategori baru berhasil ditambahkan.', 'success');
      }
      setCategoriesError(null);
      return { ok: true };
    } catch (err) {
      if (err instanceof ApiError) {
        showToast(err.message, 'error');
        return { ok: false, error: err.message, fieldErrors: err.errors };
      }
      const message = 'Terjadi kesalahan saat menyimpan data kategori.';
      showToast(message, 'error');
      return { ok: false, error: message };
    }
  };

  const deleteCategory = async (id: string) => {
    try {
      const res = await apiRequest<{ message: string }>(`/kategori/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      setCategories((prev) => prev.filter((c) => c.id !== id));
      showToast(res.message || 'Data kategori berhasil dihapus.', 'info');
      return { ok: true };
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Gagal menghapus data kategori.';
      showToast(message, 'error');
      return { ok: false, error: message };
    }
  };

  const saveFacility = async (fac: { id?: string; nama_fasilitas: string }) => {
    const payload = { nama_fasilitas: fac.nama_fasilitas.trim() };
    try {
      if (fac.id) {
        const res = await apiRequest<{
          message: string;
          data: { id: number | string; nama_fasilitas: string; tempat_wisata_count?: number };
        }>(`/fasilitas/${encodeURIComponent(fac.id)}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        const updated = normalizeFacility(res.data);
        setFacilities((prev) =>
          prev
            .map((f) => (f.id === updated.id ? updated : f))
            .sort((a, b) => a.nama_fasilitas.localeCompare(b.nama_fasilitas)),
        );
        showToast(res.message || 'Data fasilitas berhasil diperbarui.', 'success');
      } else {
        const res = await apiRequest<{
          message: string;
          data: { id: number | string; nama_fasilitas: string; tempat_wisata_count?: number };
        }>('/fasilitas', { method: 'POST', body: JSON.stringify(payload) });
        const created = normalizeFacility(res.data);
        setFacilities((prev) =>
          [...prev, created].sort((a, b) => a.nama_fasilitas.localeCompare(b.nama_fasilitas)),
        );
        showToast(res.message || 'Fasilitas baru berhasil ditambahkan.', 'success');
      }
      setFacilitiesError(null);
      return { ok: true };
    } catch (err) {
      if (err instanceof ApiError) {
        showToast(err.message, 'error');
        return { ok: false, error: err.message, fieldErrors: err.errors };
      }
      const message = 'Terjadi kesalahan saat menyimpan data fasilitas.';
      showToast(message, 'error');
      return { ok: false, error: message };
    }
  };

  const deleteFacility = async (id: string) => {
    try {
      const res = await apiRequest<{ message: string }>(`/fasilitas/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      setFacilities((prev) => prev.filter((f) => f.id !== id));
      showToast(res.message || 'Data fasilitas berhasil dihapus.', 'info');
      return { ok: true };
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Gagal menghapus data fasilitas.';
      showToast(message, 'error');
      return { ok: false, error: message };
    }
  };

  const saveGuide = async (guide: { id?: string; nama: string; kontak: string | null }) => {
    const payload = {
      nama: guide.nama.trim(),
      kontak: guide.kontak && guide.kontak.trim() !== '' ? guide.kontak.trim() : null,
    };

    try {
      if (guide.id) {
        const res = await apiRequest<{
          message: string;
          data: {
            id: number | string;
            nama: string;
            kontak?: string | null;
            paket_wisata_count?: number;
          };
        }>(`/tour-guides/${encodeURIComponent(guide.id)}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        const updated = normalizeGuide(res.data);
        setGuides((prev) =>
          prev
            .map((g) => (g.id === updated.id ? updated : g))
            .sort((a, b) => a.nama.localeCompare(b.nama)),
        );
        showToast(res.message || 'Data tour guide berhasil diperbarui.', 'success');
      } else {
        const res = await apiRequest<{
          message: string;
          data: {
            id: number | string;
            nama: string;
            kontak?: string | null;
            paket_wisata_count?: number;
          };
        }>('/tour-guides', { method: 'POST', body: JSON.stringify(payload) });
        const created = normalizeGuide(res.data);
        setGuides((prev) => [...prev, created].sort((a, b) => a.nama.localeCompare(b.nama)));
        showToast(res.message || 'Tour guide baru berhasil ditambahkan.', 'success');
      }
      setGuidesError(null);
      return { ok: true };
    } catch (err) {
      if (err instanceof ApiError) {
        showToast(err.message, 'error');
        return { ok: false, error: err.message, fieldErrors: err.errors };
      }
      const message = 'Terjadi kesalahan saat menyimpan data tour guide.';
      showToast(message, 'error');
      return { ok: false, error: message };
    }
  };

  const deleteGuide = async (id: string) => {
    try {
      const res = await apiRequest<{ message: string }>(
        `/tour-guides/${encodeURIComponent(id)}`,
        { method: 'DELETE' },
      );
      setGuides((prev) => prev.filter((g) => g.id !== id));
      showToast(res.message || 'Data tour guide berhasil dihapus.', 'info');
      return { ok: true };
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Gagal menghapus data tour guide.';
      showToast(message, 'error');
      return { ok: false, error: message };
    }
  };

  return (
    <AppContext.Provider
      value={{
        route,
        navigate,
        currentUser,
        authLoading,
        cities,
        citiesLoading,
        citiesError,
        refreshCities,
        categories,
        categoriesLoading,
        categoriesError,
        refreshCategories,
        facilities,
        facilitiesLoading,
        facilitiesError,
        refreshFacilities,
        guides,
        guidesLoading,
        guidesError,
        refreshGuides,
        destinations,
        destinationsLoading,
        destinationsError,
        refreshDestinations,
        packages,
        packagesLoading,
        packagesError,
        refreshPackages,
        reservations,
        reservationsLoading,
        reservationsError,
        refreshReservations,
        catalogPreset,
        setCatalogPreset,
        authModalOpen,
        authRedirectTarget,
        openAuthModal,
        closeAuthModal,
        profileModalOpen,
        openProfileModal,
        closeProfileModal,
        login,
        registerTourist,
        updateProfile,
        updatePassword,
        logout,
        getCity,
        getCategory,
        getFacility,
        getGuide,
        getDestination,
        getPackage,
        getReservation,
        createReservation,
        confirmReservationPayment,
        failReservationPayment,
        cancelReservation,
        saveDestination,
        deleteDestination,
        savePackage,
        deletePackage,
        saveCity,
        deleteCity,
        saveCategory,
        deleteCategory,
        saveFacility,
        deleteFacility,
        saveGuide,
        deleteGuide,
        toasts,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within AppProvider');
  }
  return ctx;
}
