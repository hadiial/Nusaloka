export type UserRole = 'wisatawan' | 'admin';

export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  phone: string;
  password: string;
  role: UserRole;
  avatarInitials: string;
}

export interface City {
  id: string;
  name: string;
  province: string;
  description: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  description: string;
}

export interface Facility {
  id: string;
  name: string;
  icon: string;
}

export interface TourGuide {
  id: string;
  name: string;
  specialty: string;
  experienceYears: number;
  phone: string;
  email: string;
  bio: string;
  languages: string;
  photoUrl?: string;
}

export interface DestinationPhoto {
  id: string;
  url: string;
  caption: string;
  fileName?: string;
  fileSizeLabel?: string;
}

export interface Destination {
  id: string;
  name: string;
  cityId: string;
  categoryId: string;
  htm: number;
  rating: number;
  reviewCount: number;
  address: string;
  openHours: string;
  mapsUrl: string;
  description: string;
  facilityIds: string[];
  photos: DestinationPhoto[];
  featured?: boolean;
  createdAt: string;
}

export interface PackageItineraryStop {
  destinationId: string;
  dayLabel: string;
  activityNote: string;
  spotTitle?: string;
  photoUrl?: string;
}

export interface TourPackage {
  id: string;
  title: string;
  subtitle: string;
  guideId: string;
  cityId: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  durationLabel: string;
  tripTag?: string;
  pricePerPerson: number;
  totalQuota: number;
  remainingQuota: number;
  description: string;
  inclusions: string[];
  exclusions: string[];
  itinerary: PackageItineraryStop[];
  coverUrl: string;
  createdAt: string;
}

export type ReservationStatus = 'Pending' | 'Confirmed' | 'Cancelled';
export type PaymentStatus = 'Menunggu Pembayaran' | 'Berhasil' | 'Gagal' | 'Dibatalkan';
export type PaymentMethod = 'Transfer Bank' | 'E-Wallet' | 'QRIS' | 'Kartu Kredit';

export interface Reservation {
  id: string;
  bookingCode: string;
  userId: string;
  touristName: string;
  touristEmail: string;
  touristPhone: string;
  packageId: string;
  visitDate: string;
  peopleCount: number;
  unitPrice: number;
  totalPrice: number;
  reservationStatus: ReservationStatus;
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethod;
  notes?: string;
  createdAt: string;
  paidAt?: string;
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
