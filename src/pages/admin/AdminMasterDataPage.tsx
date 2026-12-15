import React, { useEffect, useMemo, useState } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { CancelFormConfirmModal } from '../../components/CancelFormConfirmModal';
import { useApp } from '../../context/AppContext';

type MasterTab = 'kota' | 'kategori' | 'fasilitas' | 'tour-guide';

interface AdminMasterDataPageProps {
  tab: MasterTab;
}

export const AdminMasterDataPage: React.FC<AdminMasterDataPageProps> = ({ tab }) => {
  const {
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
    packages,
    saveCity,
    deleteCity,
    saveCategory,
    deleteCategory,
    saveFacility,
    deleteFacility,
    saveGuide,
    deleteGuide,
    showToast,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [modalOpen, setModalOpen] = useState(false);
  const [cancelFormConfirmOpen, setCancelFormConfirmOpen] = useState(false);
  const [editId, setEditId] = useState<string | undefined>(undefined);
  const [deleteConfirm, setDeleteConfirm] = useState<{
    id: string;
    label: string;
    usage: number;
  } | null>(null);

  // Form state (hanya kolom yang ada di database)
  const [nameInput, setNameInput] = useState(''); // nama_kota / nama_kategori / nama_fasilitas / nama
  const [kontakInput, setKontakInput] = useState(''); // kontak (tour_guide)
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  const tabMeta: Record<
    MasterTab,
    {
      headerTitle: string;
      headerSubtitle: string;
      cardTitle: string;
      cardSubtitle: string;
      addLabel: string;
      searchPlaceholder: string;
      nameLabel: string;
      namePlaceholder: string;
      nameFieldKey: string;
      itemUnit: string;
    }
  > = {
    kota: {
      headerTitle: 'Data Master: Kota',
      headerSubtitle: 'Kelola daftar kota destinasi wisata Nusantara',
      cardTitle: 'Daftar Kota',
      cardSubtitle: 'Kota yang masih dipakai destinasi tidak dapat dihapus',
      addLabel: 'Tambah Kota',
      searchPlaceholder: 'Cari nama kota...',
      nameLabel: 'Nama Kota *',
      namePlaceholder: 'Contoh: Labuan Bajo',
      nameFieldKey: 'nama_kota',
      itemUnit: 'kota',
    },
    kategori: {
      headerTitle: 'Data Master: Kategori',
      headerSubtitle: 'Kelola kategori destinasi wisata untuk pengelompokan katalog',
      cardTitle: 'Daftar Kategori',
      cardSubtitle: 'Kategori yang masih dipakai destinasi tidak dapat dihapus',
      addLabel: 'Tambah Kategori',
      searchPlaceholder: 'Cari nama kategori...',
      nameLabel: 'Nama Kategori *',
      namePlaceholder: 'Contoh: Wisata Bahari',
      nameFieldKey: 'nama_kategori',
      itemUnit: 'kategori',
    },
    fasilitas: {
      headerTitle: 'Data Master: Fasilitas',
      headerSubtitle: 'Kelola daftar fasilitas pendukung yang tersedia di destinasi',
      cardTitle: 'Daftar Fasilitas',
      cardSubtitle: 'Fasilitas yang masih terpasang pada destinasi tidak dapat dihapus',
      addLabel: 'Tambah Fasilitas',
      searchPlaceholder: 'Cari nama fasilitas...',
      nameLabel: 'Nama Fasilitas *',
      namePlaceholder: 'Contoh: Area Parkir Luas',
      nameFieldKey: 'nama_fasilitas',
      itemUnit: 'fasilitas',
    },
    'tour-guide': {
      headerTitle: 'Data Master: Tour Guide',
      headerSubtitle: 'Kelola nama dan kontak pemandu wisata Nusaloka',
      cardTitle: 'Daftar Tour Guide',
      cardSubtitle: 'Pemandu yang masih ditugaskan pada paket wisata aktif tidak dapat dihapus',
      addLabel: 'Tambah Tour Guide',
      searchPlaceholder: 'Cari nama atau kontak tour guide...',
      nameLabel: 'Nama Tour Guide *',
      namePlaceholder: 'Contoh: Raka Pratama',
      nameFieldKey: 'nama',
      itemUnit: 'tour guide',
    },
  };

  useEffect(() => {
    setPage(1);
  }, [tab]);

  const openAdd = () => {
    setEditId(undefined);
    setNameInput('');
    setKontakInput('');
    setFormError(null);
    setFieldErrors({});
    setModalOpen(true);
  };

  const openEditCity = (c: (typeof cities)[0]) => {
    setEditId(c.id);
    setNameInput(c.nama_kota);
    setFormError(null);
    setFieldErrors({});
    setModalOpen(true);
  };

  const openEditCategory = (cat: (typeof categories)[0]) => {
    setEditId(cat.id);
    setNameInput(cat.nama_kategori);
    setFormError(null);
    setFieldErrors({});
    setModalOpen(true);
  };

  const openEditFacility = (fac: (typeof facilities)[0]) => {
    setEditId(fac.id);
    setNameInput(fac.nama_fasilitas);
    setFormError(null);
    setFieldErrors({});
    setModalOpen(true);
  };

  const openEditGuide = (g: (typeof guides)[0]) => {
    setEditId(g.id);
    setNameInput(g.nama);
    setKontakInput(g.kontak ?? '');
    setFormError(null);
    setFieldErrors({});
    setModalOpen(true);
  };

  const handleRequestCancelModal = () => {
    if (submitting) return;
    setCancelFormConfirmOpen(true);
  };

  const handleConfirmCancelModal = () => {
    setCancelFormConfirmOpen(false);
    setModalOpen(false);
    setEditId(undefined);
    setNameInput('');
    setKontakInput('');
    setFormError(null);
    setFieldErrors({});
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});
    if (!nameInput.trim()) {
      setFormError('Nama wajib diisi.');
      return;
    }

    setSubmitting(true);
    try {
      let result: { ok: boolean; error?: string; fieldErrors?: Record<string, string[]> };
      if (tab === 'kota') {
        result = await saveCity({ id: editId, nama_kota: nameInput.trim() });
      } else if (tab === 'kategori') {
        result = await saveCategory({ id: editId, nama_kategori: nameInput.trim() });
      } else if (tab === 'fasilitas') {
        result = await saveFacility({ id: editId, nama_fasilitas: nameInput.trim() });
      } else {
        result = await saveGuide({
          id: editId,
          nama: nameInput.trim(),
          kontak: kontakInput.trim() || null,
        });
      }

      if (result.ok) {
        setModalOpen(false);
      } else {
        setFormError(result.error ?? 'Gagal menyimpan data.');
        setFieldErrors(result.fieldErrors ?? {});
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteClick = (id: string, label: string, usage: number) => {
    if (usage > 0) {
      const entity = tab === 'tour-guide' ? 'paket wisata aktif' : 'destinasi';
      showToast(
        `"${label}" masih digunakan oleh ${usage} ${entity} sehingga tidak dapat dihapus.`,
        'error',
      );
      return;
    }
    setDeleteConfirm({ id, label, usage });
  };

  const confirmDelete = async () => {
    if (!deleteConfirm) return;
    setDeleting(true);
    try {
      if (tab === 'kota') await deleteCity(deleteConfirm.id);
      else if (tab === 'kategori') await deleteCategory(deleteConfirm.id);
      else if (tab === 'fasilitas') await deleteFacility(deleteConfirm.id);
      else await deleteGuide(deleteConfirm.id);
    } finally {
      setDeleting(false);
      setDeleteConfirm(null);
    }
  };

  const filteredCities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cities.filter((c) => !q || c.nama_kota.toLowerCase().includes(q));
  }, [cities, searchQuery]);

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return categories.filter((c) => !q || c.nama_kategori.toLowerCase().includes(q));
  }, [categories, searchQuery]);

  const filteredFacilities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return facilities.filter((f) => !q || f.nama_fasilitas.toLowerCase().includes(q));
  }, [facilities, searchQuery]);

  const filteredGuides = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return guides.filter(
      (g) =>
        !q ||
        g.nama.toLowerCase().includes(q) ||
        (g.kontak ?? '').toLowerCase().includes(q),
    );
  }, [guides, searchQuery]);

  const meta = tabMeta[tab];

  const activeTotalItems =
    tab === 'kota'
      ? filteredCities.length
      : tab === 'kategori'
        ? filteredCategories.length
        : tab === 'fasilitas'
          ? filteredFacilities.length
          : filteredGuides.length;

  const totalPages = Math.max(1, Math.ceil(activeTotalItems / pageSize));
  const currentPage = Math.min(page, totalPages);

  const paginatedCities = filteredCities.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  const paginatedCategories = filteredCategories.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  const paginatedFacilities = filteredFacilities.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  const paginatedGuides = filteredGuides.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  const activeError =
    tab === 'kota'
      ? citiesError
      : tab === 'kategori'
        ? categoriesError
        : tab === 'fasilitas'
          ? facilitiesError
          : guidesError;

  const handleReload = () => {
    if (tab === 'kota') void refreshCities();
    else if (tab === 'kategori') void refreshCategories();
    else if (tab === 'fasilitas') void refreshFacilities();
    else void refreshGuides();
  };

  return (
    <AdminLayout title={meta.headerTitle} subtitle={meta.headerSubtitle}>
      <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant shadow-xs overflow-hidden">
        {/* Card Header */}
        <div className="p-5 sm:p-6 border-b border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-title-md font-bold text-light-on-surface">{meta.cardTitle}</h2>
            <p className="text-body-md text-light-on-surface-variant mt-0.5">
              {meta.cardSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={openAdd}
            className="px-4 py-2.5 rounded-md bg-light-primary hover:bg-light-on-primary-container text-light-on-primary text-label-lg font-semibold inline-flex items-center gap-2 self-start sm:self-auto whitespace-nowrap transition-colors"
          >
            <span className="material-symbols-outlined text-[19px]">add</span>
            <span>{meta.addLabel}</span>
          </button>
        </div>

        {/* Search Bar inside Card */}
        <div className="px-5 sm:px-6 py-4 border-b border-light-outline-variant/60 bg-light-surface-container-lowest">
          <div className="relative max-w-md">
            <span className="material-symbols-outlined text-[19px] text-light-outline absolute left-3 top-1/2 -translate-y-1/2">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder={meta.searchPlaceholder}
              className="w-full pl-10 pr-3.5 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-body-md text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
            />
          </div>
        </div>

        {activeError && (
          <div className="mx-5 sm:mx-6 mt-4 p-3.5 rounded-md bg-error-container/70 text-on-error-container text-body-md flex items-center justify-between gap-3">
            <span>{activeError}</span>
            <button
              type="button"
              onClick={handleReload}
              className="px-3 py-1 rounded-md bg-error text-on-error text-label-md font-semibold whitespace-nowrap"
            >
              Muat Ulang
            </button>
          </div>
        )}

        {/* Table Content */}
        <div className="overflow-x-auto">
          {tab === 'kota' && (
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low/70 border-b border-light-outline-variant text-label-md text-light-on-surface-variant">
                <tr>
                  <th className="py-3 px-6 font-semibold w-24">ID</th>
                  <th className="py-3 px-4 font-semibold">Nama Kota (nama_kota)</th>
                  <th className="py-3 px-4 font-semibold">Status Penggunaan</th>
                  <th className="py-3 px-6 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant/70 text-body-md">
                {citiesLoading && cities.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-8 px-6 text-center text-light-on-surface-variant"
                    >
                      Memuat data kota dari server...
                    </td>
                  </tr>
                ) : filteredCities.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-8 px-6 text-center text-light-on-surface-variant"
                    >
                      Belum ada data kota yang sesuai.
                    </td>
                  </tr>
                ) : (
                  paginatedCities.map((c) => {
                    const usage =
                      c.tempat_wisata_count ??
                      destinations.filter((d) => d.kota_id === c.id).length;
                    return (
                      <tr key={c.id} className="hover:bg-light-surface-container-low/30">
                        <td className="py-3.5 px-6 font-mono text-label-md text-light-outline">
                          #{c.id}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-light-on-surface">
                          {c.nama_kota}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {usage > 0 ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container text-label-sm font-semibold tabular-nums">
                              Digunakan ({usage} destinasi)
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-surface-container text-light-outline text-label-sm font-semibold">
                              Belum digunakan
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-6 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditCity(c)}
                              className="px-3 py-1.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low text-label-md font-semibold text-light-on-surface inline-flex items-center gap-1.5"
                            >
                              <span className="material-symbols-outlined text-[15px]">edit</span>
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteClick(c.id, c.nama_kota, usage)}
                              className="px-3 py-1.5 rounded-md bg-error-container/70 hover:bg-error-container text-on-error-container text-label-md font-semibold inline-flex items-center gap-1.5 transition-colors"
                            >
                              <span className="material-symbols-outlined text-[15px]">delete</span>
                              <span>Hapus</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}

          {tab === 'kategori' && (
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low/70 border-b border-light-outline-variant text-label-md text-light-on-surface-variant">
                <tr>
                  <th className="py-3 px-6 font-semibold w-24">ID</th>
                  <th className="py-3 px-4 font-semibold">Nama Kategori (nama_kategori)</th>
                  <th className="py-3 px-4 font-semibold">Status Penggunaan</th>
                  <th className="py-3 px-6 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant/70 text-body-md">
                {categoriesLoading && categories.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-8 px-6 text-center text-light-on-surface-variant"
                    >
                      Memuat data kategori dari server...
                    </td>
                  </tr>
                ) : filteredCategories.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-8 px-6 text-center text-light-on-surface-variant"
                    >
                      Belum ada data kategori yang sesuai.
                    </td>
                  </tr>
                ) : (
                  paginatedCategories.map((cat) => {
                    const usage =
                      cat.tempat_wisata_count ??
                      destinations.filter((d) => d.kategori_id === cat.id).length;
                    return (
                      <tr key={cat.id} className="hover:bg-light-surface-container-low/30">
                        <td className="py-3.5 px-6 font-mono text-label-md text-light-outline">
                          #{cat.id}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-light-on-surface">
                          {cat.nama_kategori}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {usage > 0 ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container text-label-sm font-semibold tabular-nums">
                              Digunakan ({usage} destinasi)
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-surface-container text-light-outline text-label-sm font-semibold">
                              Belum digunakan
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-6 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditCategory(cat)}
                              className="px-3 py-1.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low text-label-md font-semibold text-light-on-surface inline-flex items-center gap-1.5"
                            >
                              <span className="material-symbols-outlined text-[15px]">edit</span>
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteClick(cat.id, cat.nama_kategori, usage)}
                              className="px-3 py-1.5 rounded-md bg-error-container/70 hover:bg-error-container text-on-error-container text-label-md font-semibold inline-flex items-center gap-1.5 transition-colors"
                            >
                              <span className="material-symbols-outlined text-[15px]">delete</span>
                              <span>Hapus</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}

          {tab === 'fasilitas' && (
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low/70 border-b border-light-outline-variant text-label-md text-light-on-surface-variant">
                <tr>
                  <th className="py-3 px-6 font-semibold w-24">ID</th>
                  <th className="py-3 px-4 font-semibold">Nama Fasilitas (nama_fasilitas)</th>
                  <th className="py-3 px-4 font-semibold">Status Penggunaan</th>
                  <th className="py-3 px-6 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant/70 text-body-md">
                {facilitiesLoading && facilities.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-8 px-6 text-center text-light-on-surface-variant"
                    >
                      Memuat data fasilitas dari server...
                    </td>
                  </tr>
                ) : filteredFacilities.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-8 px-6 text-center text-light-on-surface-variant"
                    >
                      Belum ada data fasilitas yang sesuai.
                    </td>
                  </tr>
                ) : (
                  paginatedFacilities.map((fac) => {
                    const usage =
                      fac.tempat_wisata_count ??
                      destinations.filter((d) => (d.fasilitas_ids ?? []).includes(fac.id)).length;
                    return (
                      <tr key={fac.id} className="hover:bg-light-surface-container-low/30">
                        <td className="py-3.5 px-6 font-mono text-label-md text-light-outline">
                          #{fac.id}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-light-on-surface">
                          {fac.nama_fasilitas}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {usage > 0 ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container text-label-sm font-semibold tabular-nums">
                              Digunakan ({usage} destinasi)
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-surface-container text-light-outline text-label-sm font-semibold">
                              Belum digunakan
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-6 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditFacility(fac)}
                              className="px-3 py-1.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low text-label-md font-semibold text-light-on-surface inline-flex items-center gap-1.5"
                            >
                              <span className="material-symbols-outlined text-[15px]">edit</span>
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteClick(fac.id, fac.nama_fasilitas, usage)}
                              className="px-3 py-1.5 rounded-md bg-error-container/70 hover:bg-error-container text-on-error-container text-label-md font-semibold inline-flex items-center gap-1.5 transition-colors"
                            >
                              <span className="material-symbols-outlined text-[15px]">delete</span>
                              <span>Hapus</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}

          {tab === 'tour-guide' && (
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low/70 border-b border-light-outline-variant text-label-md text-light-on-surface-variant">
                <tr>
                  <th className="py-3 px-6 font-semibold w-24">ID</th>
                  <th className="py-3 px-4 font-semibold">Nama Tour Guide (nama)</th>
                  <th className="py-3 px-4 font-semibold">Kontak (kontak)</th>
                  <th className="py-3 px-4 font-semibold">Status Penugasan</th>
                  <th className="py-3 px-6 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant/70 text-body-md">
                {guidesLoading && guides.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-8 px-6 text-center text-light-on-surface-variant"
                    >
                      Memuat data tour guide dari server...
                    </td>
                  </tr>
                ) : filteredGuides.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-8 px-6 text-center text-light-on-surface-variant"
                    >
                      Belum ada data tour guide yang sesuai.
                    </td>
                  </tr>
                ) : (
                  paginatedGuides.map((g) => {
                    const usage =
                      g.paket_wisata_count ??
                      packages.filter((p) => p.tour_guide_id === g.id).length;
                    return (
                      <tr key={g.id} className="hover:bg-light-surface-container-low/30">
                        <td className="py-3.5 px-6 font-mono text-label-md text-light-outline">
                          #{g.id}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-light-on-surface">
                          {g.nama}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-label-md text-light-on-surface whitespace-nowrap">
                          {g.kontak || '-'}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {usage > 0 ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container text-label-sm font-semibold tabular-nums">
                              Bertugas ({usage} paket)
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-surface-container text-light-outline text-label-sm font-semibold">
                              Belum bertugas
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-6 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditGuide(g)}
                              className="px-3 py-1.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low text-label-md font-semibold text-light-on-surface inline-flex items-center gap-1.5"
                            >
                              <span className="material-symbols-outlined text-[15px]">edit</span>
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteClick(g.id, g.nama, usage)}
                              className="px-3 py-1.5 rounded-md bg-error-container/70 hover:bg-error-container text-on-error-container text-label-md font-semibold inline-flex items-center gap-1.5 transition-colors"
                            >
                              <span className="material-symbols-outlined text-[15px]">delete</span>
                              <span>Hapus</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination Footer */}
        <div className="px-5 sm:px-6 py-3.5 border-t border-light-outline-variant bg-light-surface-container-low/50 flex flex-wrap items-center justify-between gap-3 text-label-md text-light-on-surface-variant">
          <span className="tabular-nums">
            Halaman {currentPage} dari {totalPages} ({activeTotalItems} {meta.itemUnit})
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
            >
              Sebelumnya
            </button>
            {totalPages > 1 &&
              Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setPage(pageNum)}
                  className={`min-w-[34px] px-2.5 py-1.5 rounded border text-label-md font-semibold tabular-nums transition-colors ${
                    pageNum === currentPage
                      ? 'border-light-primary bg-light-primary text-light-on-primary'
                      : 'border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low text-light-on-surface'
                  }`}
                >
                  {pageNum}
                </button>
              ))}
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
            >
              Berikutnya
            </button>
          </div>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-light-scrim/60 p-4">
          <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-title-lg font-bold">
              {editId ? 'Edit' : 'Tambah'}{' '}
              {tab === 'kota'
                ? 'Kota'
                : tab === 'kategori'
                  ? 'Kategori'
                  : tab === 'fasilitas'
                    ? 'Fasilitas'
                    : 'Tour Guide'}
            </h3>
            <form onSubmit={handleSave} className="space-y-3.5">
              {formError && (
                <div className="p-3 rounded-md bg-error-container/70 text-on-error-container text-body-sm">
                  {formError}
                </div>
              )}
              <div>
                <label className="block text-label-md text-light-on-surface-variant mb-1">
                  {meta.nameLabel}
                </label>
                <input
                  type="text"
                  required
                  maxLength={255}
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder={meta.namePlaceholder}
                  className="w-full px-3.5 py-2 rounded-md border border-light-outline-variant text-body-md"
                />
                {fieldErrors[meta.nameFieldKey]?.[0] && (
                  <p className="mt-1 text-label-sm text-error">
                    {fieldErrors[meta.nameFieldKey][0]}
                  </p>
                )}
              </div>

              {tab === 'tour-guide' && (
                <div>
                  <label className="block text-label-md text-light-on-surface-variant mb-1">
                    Kontak (Opsional)
                  </label>
                  <input
                    type="text"
                    maxLength={30}
                    value={kontakInput}
                    onChange={(e) => setKontakInput(e.target.value)}
                    placeholder="Contoh: 0812-3456-7890 atau +62 812 3456 7890"
                    className="w-full px-3.5 py-2 rounded-md border border-light-outline-variant text-body-md"
                  />
                  {fieldErrors.kontak?.[0] && (
                    <p className="mt-1 text-label-sm text-error">{fieldErrors.kontak[0]}</p>
                  )}
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleRequestCancelModal}
                  className="px-4 py-2 rounded-md border border-light-outline-variant text-label-lg font-semibold disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-md bg-light-primary text-light-on-primary text-label-lg font-semibold disabled:opacity-50"
                >
                  {submitting ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <CancelFormConfirmModal
        open={cancelFormConfirmOpen}
        mode={editId ? 'edit' : 'create'}
        entityLabel={
          tab === 'kota'
            ? 'Kota'
            : tab === 'kategori'
              ? 'Kategori'
              : tab === 'fasilitas'
                ? 'Fasilitas'
                : 'Tour Guide'
        }
        onContinueEditing={() => setCancelFormConfirmOpen(false)}
        onConfirmCancel={handleConfirmCancelModal}
      />

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-light-scrim/60 p-4">
          <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-title-lg font-bold text-light-on-surface">
              Hapus {deleteConfirm.label}?
            </h3>
            <p className="text-body-md text-light-on-surface-variant">
              Item ini belum digunakan pada data lain dan aman untuk dihapus permanen.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 rounded-md border border-light-outline-variant text-label-lg font-semibold disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void confirmDelete()}
                className="px-4 py-2 rounded-md bg-error text-on-error text-label-lg font-semibold disabled:opacity-50"
              >
                {deleting ? 'Menghapus...' : 'Ya, Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};
