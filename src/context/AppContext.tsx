import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_CATEGORIES,
  INITIAL_CITIES,
  INITIAL_DESTINATIONS,
  INITIAL_FACILITIES,
  INITIAL_GUIDES,
  INITIAL_PACKAGES,
  INITIAL_RESERVATIONS,
  INITIAL_USERS,
} from '../data/seedData';
import {
  AppRoute,
  Category,
  City,
  Destination,
  Facility,
  PaymentMethod,
  Reservation,
  TourGuide,
  TourPackage,
  User,
} from '../types';
import { generateBookingCode, getInitials } from '../utils/formatters';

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

interface PersistedState {
  users: User[];
  cities: City[];
  categories: Category[];
  facilities: Facility[];
  guides: TourGuide[];
  destinations: Destination[];
  packages: TourPackage[];
  reservations: Reservation[];
  currentUserId: string | null;
}

const STORAGE_KEY = 'nusaloka_app_state_v10';

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed && Array.isArray(parsed.destinations) && Array.isArray(parsed.packages)) {
        return {
          users: parsed.users ?? INITIAL_USERS,
          cities: parsed.cities ?? INITIAL_CITIES,
          categories: parsed.categories ?? INITIAL_CATEGORIES,
          facilities: parsed.facilities ?? INITIAL_FACILITIES,
          guides: parsed.guides ?? INITIAL_GUIDES,
          destinations: parsed.destinations ?? INITIAL_DESTINATIONS,
          packages: parsed.packages ?? INITIAL_PACKAGES,
          reservations: parsed.reservations ?? INITIAL_RESERVATIONS,
          currentUserId: parsed.currentUserId ?? null,
        };
      }
    }
  } catch {
    // fallback to defaults
  }
  return {
    users: INITIAL_USERS,
    cities: INITIAL_CITIES,
    categories: INITIAL_CATEGORIES,
    facilities: INITIAL_FACILITIES,
    guides: INITIAL_GUIDES,
    destinations: INITIAL_DESTINATIONS,
    packages: INITIAL_PACKAGES,
    reservations: INITIAL_RESERVATIONS,
    currentUserId: null,
  };
}

interface AppContextValue {
  route: AppRoute;
  navigate: (nextRoute: AppRoute) => void;
  currentUser: User | null;
  users: User[];
  cities: City[];
  categories: Category[];
  facilities: Facility[];
  guides: TourGuide[];
  destinations: Destination[];
  packages: TourPackage[];
  reservations: Reservation[];

  catalogPreset: CatalogPresetFilter | null;
  setCatalogPreset: (preset: CatalogPresetFilter | null) => void;

  authModalOpen: boolean;
  authRedirectTarget: AppRoute | null;
  openAuthModal: (redirectAfter?: AppRoute) => void;
  closeAuthModal: () => void;

  login: (identifier: string, password: string) => { ok: boolean; error?: string; user?: User };
  quickLoginAs: (role: 'wisatawan' | 'admin', redirectAfter?: AppRoute) => void;
  registerTourist: (payload: {
    name: string;
    username: string;
    email: string;
    phone: string;
    password: string;
  }) => { ok: boolean; error?: string };
  logout: () => void;

  getCity: (id: string) => City | undefined;
  getCategory: (id: string) => Category | undefined;
  getFacility: (id: string) => Facility | undefined;
  getGuide: (id: string) => TourGuide | undefined;
  getDestination: (id: string) => Destination | undefined;
  getPackage: (id: string) => TourPackage | undefined;
  getReservation: (id: string) => Reservation | undefined;

  createReservation: (payload: {
    packageId: string;
    visitDate: string;
    peopleCount: number;
    notes?: string;
  }) => { ok: boolean; reservation?: Reservation; error?: string };
  confirmReservationPayment: (reservationId: string, method: PaymentMethod) => void;
  failReservationPayment: (reservationId: string, method: PaymentMethod) => void;
  cancelReservation: (reservationId: string) => void;

  saveDestination: (dest: Omit<Destination, 'id' | 'createdAt'> & { id?: string }) => void;
  deleteDestination: (id: string) => { ok: boolean; error?: string };

  savePackage: (pkg: Omit<TourPackage, 'id' | 'createdAt'> & { id?: string }) => void;
  deletePackage: (id: string) => { ok: boolean; error?: string };

  saveCity: (city: Omit<City, 'id'> & { id?: string }) => void;
  deleteCity: (id: string) => { ok: boolean; error?: string };

  saveCategory: (cat: Omit<Category, 'id'> & { id?: string }) => void;
  deleteCategory: (id: string) => { ok: boolean; error?: string };

  saveFacility: (fac: Omit<Facility, 'id'> & { id?: string }) => void;
  deleteFacility: (id: string) => { ok: boolean; error?: string };

  saveGuide: (guide: Omit<TourGuide, 'id'> & { id?: string }) => void;
  deleteGuide: (id: string) => { ok: boolean; error?: string };

  toasts: ToastItem[];
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [route, setRoute] = useState<AppRoute>({ name: 'home' });
  const [catalogPreset, setCatalogPreset] = useState<CatalogPresetFilter | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authRedirectTarget, setAuthRedirectTarget] = useState<AppRoute | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) ?? null,
    [state.users, state.currentUserId],
  );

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
    window.scrollTo({ top: 0, behavior: 'smooth' });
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

  const login = (identifier: string, password: string) => {
    const normalized = identifier.trim().toLowerCase();
    const user = state.users.find(
      (u) =>
        (u.email.toLowerCase() === normalized || u.username.toLowerCase() === normalized) &&
        u.password === password,
    );
    if (!user) {
      return { ok: false, error: 'Email/username atau kata sandi tidak sesuai.' };
    }
    setState((prev) => ({ ...prev, currentUserId: user.id }));
    showToast(`Selamat datang kembali, ${user.name}!`, 'success');
    return { ok: true, user };
  };

  const quickLoginAs = (role: 'wisatawan' | 'admin', redirectAfter?: AppRoute) => {
    const target = state.users.find((u) => u.role === role);
    if (!target) return;
    setState((prev) => ({ ...prev, currentUserId: target.id }));
    showToast(
      `Masuk sebagai ${target.name} (${role === 'admin' ? 'Pengelola' : 'Wisatawan'})`,
      'success',
    );
    if (authModalOpen) {
      const targetRoute = redirectAfter ?? authRedirectTarget;
      closeAuthModal();
      if (targetRoute) {
        navigate(targetRoute);
      } else if (role === 'admin') {
        navigate({ name: 'admin-dashboard' });
      }
    } else if (redirectAfter) {
      navigate(redirectAfter);
    } else if (role === 'admin') {
      navigate({ name: 'admin-dashboard' });
    } else {
      navigate({ name: 'home' });
    }
  };

  const registerTourist = (payload: {
    name: string;
    username: string;
    email: string;
    phone: string;
    password: string;
  }) => {
    const emailLower = payload.email.trim().toLowerCase();
    const userLower = payload.username.trim().toLowerCase();
    const exists = state.users.some(
      (u) => u.email.toLowerCase() === emailLower || u.username.toLowerCase() === userLower,
    );
    if (exists) {
      return { ok: false, error: 'Email atau username sudah terdaftar.' };
    }
    const newUser: User = {
      id: `usr-${Date.now()}`,
      name: payload.name.trim(),
      username: payload.username.trim(),
      email: payload.email.trim(),
      phone: payload.phone.trim(),
      password: payload.password,
      role: 'wisatawan',
      avatarInitials: getInitials(payload.name),
    };
    setState((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      currentUserId: newUser.id,
    }));
    showToast('Akun wisatawan berhasil dibuat dan Anda sudah masuk.', 'success');
    return { ok: true };
  };

  const logout = () => {
    setState((prev) => ({ ...prev, currentUserId: null }));
    showToast('Anda telah keluar dari akun.', 'info');
    navigate({ name: 'home' });
  };

  const getCity = (id: string) => state.cities.find((c) => c.id === id);
  const getCategory = (id: string) => state.categories.find((c) => c.id === id);
  const getFacility = (id: string) => state.facilities.find((f) => f.id === id);
  const getGuide = (id: string) => state.guides.find((g) => g.id === id);
  const getDestination = (id: string) => state.destinations.find((d) => d.id === id);
  const getPackage = (id: string) => state.packages.find((p) => p.id === id);
  const getReservation = (id: string) => state.reservations.find((r) => r.id === id);

  const createReservation = (payload: {
    packageId: string;
    visitDate: string;
    peopleCount: number;
    notes?: string;
  }) => {
    if (!currentUser) {
      return { ok: false, error: 'Silakan login terlebih dahulu untuk melakukan pemesanan.' };
    }
    const pkg = state.packages.find((p) => p.id === payload.packageId);
    if (!pkg) {
      return { ok: false, error: 'Paket wisata tidak ditemukan.' };
    }
    if (payload.peopleCount < 1) {
      return { ok: false, error: 'Jumlah peserta minimal 1 orang.' };
    }
    if (payload.peopleCount > pkg.remainingQuota) {
      return {
        ok: false,
        error: `Jumlah peserta melebihi sisa kuota tersedia (${pkg.remainingQuota} kursi).`,
      };
    }

    const newReservation: Reservation = {
      id: `res-${Date.now()}`,
      bookingCode: generateBookingCode(),
      userId: currentUser.id,
      touristName: currentUser.name,
      touristEmail: currentUser.email,
      touristPhone: currentUser.phone,
      packageId: pkg.id,
      visitDate: payload.visitDate,
      peopleCount: payload.peopleCount,
      unitPrice: pkg.pricePerPerson,
      totalPrice: pkg.pricePerPerson * payload.peopleCount,
      reservationStatus: 'Pending',
      paymentStatus: 'Menunggu Pembayaran',
      notes: payload.notes?.trim() || undefined,
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      reservations: [newReservation, ...prev.reservations],
      packages: prev.packages.map((p) =>
        p.id === pkg.id
          ? { ...p, remainingQuota: Math.max(0, p.remainingQuota - payload.peopleCount) }
          : p,
      ),
    }));

    return { ok: true, reservation: newReservation };
  };

  const confirmReservationPayment = (reservationId: string, method: PaymentMethod) => {
    setState((prev) => ({
      ...prev,
      reservations: prev.reservations.map((r) =>
        r.id === reservationId
          ? {
              ...r,
              reservationStatus: 'Confirmed',
              paymentStatus: 'Berhasil',
              paymentMethod: method,
              paidAt: new Date().toISOString(),
            }
          : r,
      ),
    }));
    showToast('Pembayaran simulasi berhasil! Reservasi telah dikonfirmasi.', 'success');
  };

  const failReservationPayment = (reservationId: string, method: PaymentMethod) => {
    setState((prev) => ({
      ...prev,
      reservations: prev.reservations.map((r) =>
        r.id === reservationId
          ? {
              ...r,
              reservationStatus: 'Pending',
              paymentStatus: 'Gagal',
              paymentMethod: method,
            }
          : r,
      ),
    }));
    showToast('Simulasi pembayaran gagal. Anda dapat mencoba bayar lagi.', 'error');
  };

  const cancelReservation = (reservationId: string) => {
    const target = state.reservations.find((r) => r.id === reservationId);
    if (!target || target.reservationStatus === 'Cancelled') return;

    setState((prev) => ({
      ...prev,
      reservations: prev.reservations.map((r) =>
        r.id === reservationId
          ? {
              ...r,
              reservationStatus: 'Cancelled',
              paymentStatus: 'Dibatalkan',
            }
          : r,
      ),
      packages: prev.packages.map((p) =>
        p.id === target.packageId
          ? {
              ...p,
              remainingQuota: Math.min(p.totalQuota, p.remainingQuota + target.peopleCount),
            }
          : p,
      ),
    }));
    showToast(
      `Reservasi ${target.bookingCode} dibatalkan dan ${target.peopleCount} kuota dikembalikan.`,
      'info',
    );
  };

  const saveDestination = (dest: Omit<Destination, 'id' | 'createdAt'> & { id?: string }) => {
    if (dest.id) {
      setState((prev) => ({
        ...prev,
        destinations: prev.destinations.map((d) => (d.id === dest.id ? { ...d, ...dest } : d)),
      }));
      showToast('Destinasi wisata berhasil diperbarui.', 'success');
    } else {
      const created: Destination = {
        ...dest,
        id: `dest-${Date.now()}`,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setState((prev) => ({ ...prev, destinations: [created, ...prev.destinations] }));
      showToast('Destinasi wisata baru berhasil ditambahkan.', 'success');
    }
  };

  const deleteDestination = (id: string) => {
    const usedInPkg = state.packages.some((p) =>
      p.itinerary.some((stop) => stop.destinationId === id),
    );
    if (usedInPkg) {
      showToast('Destinasi sedang digunakan dalam rute paket wisata.', 'error');
      return { ok: false, error: 'Destinasi masih terhubung dengan paket wisata aktif.' };
    }
    setState((prev) => ({
      ...prev,
      destinations: prev.destinations.filter((d) => d.id !== id),
    }));
    showToast('Destinasi wisata telah dihapus.', 'info');
    return { ok: true };
  };

  const savePackage = (pkg: Omit<TourPackage, 'id' | 'createdAt'> & { id?: string }) => {
    if (pkg.id) {
      setState((prev) => ({
        ...prev,
        packages: prev.packages.map((p) => (p.id === pkg.id ? { ...p, ...pkg } : p)),
      }));
      showToast('Paket wisata berhasil diperbarui.', 'success');
    } else {
      const created: TourPackage = {
        ...pkg,
        id: `pkg-${Date.now()}`,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setState((prev) => ({ ...prev, packages: [created, ...prev.packages] }));
      showToast('Paket wisata baru berhasil ditambahkan.', 'success');
    }
  };

  const deletePackage = (id: string) => {
    const hasReservations = state.reservations.some(
      (r) => r.packageId === id && r.reservationStatus !== 'Cancelled',
    );
    if (hasReservations) {
      showToast('Paket tidak dapat dihapus karena memiliki reservasi aktif.', 'error');
      return { ok: false, error: 'Paket memiliki reservasi aktif.' };
    }
    setState((prev) => ({
      ...prev,
      packages: prev.packages.filter((p) => p.id !== id),
    }));
    showToast('Paket wisata telah dihapus.', 'info');
    return { ok: true };
  };

  const saveCity = (city: Omit<City, 'id'> & { id?: string }) => {
    if (city.id) {
      setState((prev) => ({
        ...prev,
        cities: prev.cities.map((c) => (c.id === city.id ? { ...c, ...city } : c)),
      }));
      showToast('Data kota berhasil diperbarui.', 'success');
    } else {
      setState((prev) => ({
        ...prev,
        cities: [...prev.cities, { ...city, id: `city-${Date.now()}` }],
      }));
      showToast('Kota baru berhasil ditambahkan.', 'success');
    }
  };

  const deleteCity = (id: string) => {
    const count = state.destinations.filter((d) => d.cityId === id).length;
    if (count > 0) {
      showToast(`Kota tidak dapat dihapus karena digunakan oleh ${count} destinasi.`, 'error');
      return { ok: false, error: `Digunakan oleh ${count} destinasi.` };
    }
    setState((prev) => ({ ...prev, cities: prev.cities.filter((c) => c.id !== id) }));
    showToast('Data kota berhasil dihapus.', 'info');
    return { ok: true };
  };

  const saveCategory = (cat: Omit<Category, 'id'> & { id?: string }) => {
    if (cat.id) {
      setState((prev) => ({
        ...prev,
        categories: prev.categories.map((c) => (c.id === cat.id ? { ...c, ...cat } : c)),
      }));
      showToast('Data kategori berhasil diperbarui.', 'success');
    } else {
      setState((prev) => ({
        ...prev,
        categories: [...prev.categories, { ...cat, id: `cat-${Date.now()}` }],
      }));
      showToast('Kategori baru berhasil ditambahkan.', 'success');
    }
  };

  const deleteCategory = (id: string) => {
    const count = state.destinations.filter((d) => d.categoryId === id).length;
    if (count > 0) {
      showToast(`Kategori tidak dapat dihapus karena digunakan oleh ${count} destinasi.`, 'error');
      return { ok: false, error: `Digunakan oleh ${count} destinasi.` };
    }
    setState((prev) => ({ ...prev, categories: prev.categories.filter((c) => c.id !== id) }));
    showToast('Data kategori berhasil dihapus.', 'info');
    return { ok: true };
  };

  const saveFacility = (fac: Omit<Facility, 'id'> & { id?: string }) => {
    if (fac.id) {
      setState((prev) => ({
        ...prev,
        facilities: prev.facilities.map((f) => (f.id === fac.id ? { ...f, ...fac } : f)),
      }));
      showToast('Data fasilitas berhasil diperbarui.', 'success');
    } else {
      setState((prev) => ({
        ...prev,
        facilities: [...prev.facilities, { ...fac, id: `fac-${Date.now()}` }],
      }));
      showToast('Fasilitas baru berhasil ditambahkan.', 'success');
    }
  };

  const deleteFacility = (id: string) => {
    const count = state.destinations.filter((d) => d.facilityIds.includes(id)).length;
    if (count > 0) {
      showToast(`Fasilitas tidak dapat dihapus karena digunakan oleh ${count} destinasi.`, 'error');
      return { ok: false, error: `Digunakan oleh ${count} destinasi.` };
    }
    setState((prev) => ({ ...prev, facilities: prev.facilities.filter((f) => f.id !== id) }));
    showToast('Data fasilitas berhasil dihapus.', 'info');
    return { ok: true };
  };

  const saveGuide = (guide: Omit<TourGuide, 'id'> & { id?: string }) => {
    if (guide.id) {
      setState((prev) => ({
        ...prev,
        guides: prev.guides.map((g) => (g.id === guide.id ? { ...g, ...guide } : g)),
      }));
      showToast('Data tour guide berhasil diperbarui.', 'success');
    } else {
      setState((prev) => ({
        ...prev,
        guides: [...prev.guides, { ...guide, id: `guide-${Date.now()}` }],
      }));
      showToast('Tour guide baru berhasil ditambahkan.', 'success');
    }
  };

  const deleteGuide = (id: string) => {
    const count = state.packages.filter((p) => p.guideId === id).length;
    if (count > 0) {
      showToast(`Tour guide tidak dapat dihapus karena memandu ${count} paket wisata.`, 'error');
      return { ok: false, error: `Digunakan oleh ${count} paket wisata.` };
    }
    setState((prev) => ({ ...prev, guides: prev.guides.filter((g) => g.id !== id) }));
    showToast('Data tour guide berhasil dihapus.', 'info');
    return { ok: true };
  };

  return (
    <AppContext.Provider
      value={{
        route,
        navigate,
        currentUser,
        users: state.users,
        cities: state.cities,
        categories: state.categories,
        facilities: state.facilities,
        guides: state.guides,
        destinations: state.destinations,
        packages: state.packages,
        reservations: state.reservations,
        catalogPreset,
        setCatalogPreset,
        authModalOpen,
        authRedirectTarget,
        openAuthModal,
        closeAuthModal,
        login,
        quickLoginAs,
        registerTourist,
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
