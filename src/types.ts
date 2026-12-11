export type UserRole = 'wisatawan' | 'pengelola';

export interface User {
  id: string;
  nama: string;
  username: string;
  email: string;
  kontak: string | null;
  role: UserRole;
}

export interface City {
  id: string;
  nama_kota: string;
  tempat_wisata_count?: number;
}

export interface Category {
  id: string;
  nama_kategori: string;
  tempat_wisata_count?: number;
}

export interface Facility {
  id: string;
  nama_fasilitas: string;
  tempat_wisata_count?: number;
}

export interface TourGuide {
  id: string;
  nama: string;
  kontak: string | null;
  paket_wisata_count?: number;
}

export interface DestinationPhoto {
  id: string;
  tempat_wisata_id?: string;
  url_foto: string;
  keterangan: string | null;
}

export interface Destination {
  id: string;
  kota_id: string;
  kategori_id: string;
  nama: string;
  alamat: string;
  link_gmaps: string | null;
  deskripsi: string | null;
  htm: number;
  rating: number | null;
  fasilitas_ids: string[];
  foto: DestinationPhoto[];
  paket_wisata_count?: number;
  created_at?: string;
}

export interface DestinationSavePayload {
  id?: string;
  kota_id: string;
  kategori_id: string;
  nama: string;
  alamat: string;
  link_gmaps: string | null;
  deskripsi: string | null;
  htm: number;
  rating: number | null;
  fasilitas_ids: string[];
  existing_foto?: Array<{ id: string; keterangan: string | null }>;
  deleted_foto_ids?: string[];
  new_foto_files?: Array<{ file: File; keterangan: string }>;
  new_foto_urls?: Array<{ url_foto: string; keterangan: string | null }>;
}

export interface PackageItineraryStop {
  tempat_wisata_id: string;
  urutan: number;
}

export interface TourPackage {
  id: string;
  pengelola_id: string;
  tour_guide_id: string;
  nama_paket: string;
  deskripsi: string | null;
  harga_satuan: number;
  kuota_total: number;
  sisa_kuota: number;
  tanggal_mulai: string; // YYYY-MM-DD
  tanggal_selesai: string; // YYYY-MM-DD
  destinasi: PackageItineraryStop[];
  reservasi_count?: number;
  created_at?: string;
}

export interface PackageSavePayload {
  id?: string;
  pengelola_id?: string;
  tour_guide_id: string;
  nama_paket: string;
  deskripsi: string | null;
  harga_satuan: number;
  kuota_total: number;
  tanggal_mulai: string;
  tanggal_selesai: string;
  destinasi: PackageItineraryStop[];
}

export type ReservationStatus = 'pending' | 'confirmed' | 'cancelled';
export type PaymentStatus = 'berhasil' | 'gagal';
export type PaymentMethod = 'Transfer Bank' | 'QRIS' | 'E-Wallet' | 'Virtual Account';

export interface SimulatedPayment {
  id: string;
  reservasi_id: string;
  metode_simulasi: PaymentMethod;
  nominal: number;
  status_pembayaran: PaymentStatus;
  waktu_bayar: string | null;
}

export interface Reservation {
  id: string;
  wisatawan_id: string;
  paket_wisata_id: string;
  kuantitas: number;
  tanggal_kunjungan: string; // YYYY-MM-DD
  harga_satuan: number;
  total: number;
  status_reservasi: ReservationStatus;
  created_at?: string;
  wisatawan?: {
    id: string;
    nama: string;
    email: string;
    kontak: string | null;
    username?: string;
  };
  pembayaran_simulasi?: SimulatedPayment | null;
}

export type AppRoute =
  | { name: 'home' }
  | { name: 'destinations' }
  | { name: 'destination-detail'; id: string }
  | { name: 'packages' }
  | { name: 'package-detail'; id: string }
  | { name: 'checkout'; reservationId: string }
  | { name: 'payment-success'; reservationId: string }
  | { name: 'payment-failed'; reservationId: string }
  | { name: 'my-reservations' }
  | { name: 'login'; redirectAfter?: AppRoute }
  | { name: 'register' }
  | { name: 'admin-dashboard' }
  | { name: 'admin-destinations' }
  | { name: 'admin-packages' }
  | { name: 'admin-reservations' }
  | { name: 'admin-master'; tab: 'kota' | 'kategori' | 'fasilitas' | 'tour-guide' }
  | { name: 'admin-reports' };
