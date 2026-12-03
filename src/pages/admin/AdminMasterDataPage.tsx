import React, { useMemo, useState } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { useApp } from '../../context/AppContext';

type MasterTab = 'kota' | 'kategori' | 'fasilitas' | 'tour-guide';

interface AdminMasterDataPageProps {
  tab: MasterTab;
}

export const AdminMasterDataPage: React.FC<AdminMasterDataPageProps> = ({ tab }) => {
  const {
    cities,
    categories,
    facilities,
    guides,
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
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | undefined>(undefined);
  const [deleteConfirm, setDeleteConfirm] = useState<{
    id: string;
    label: string;
    usage: number;
  } | null>(null);

  // Form state
  const [field1, setField1] = useState(''); // name
  const [field2, setField2] = useState(''); // province / icon / specialty
  const [field3, setField3] = useState(''); // description / bio
  const [field4, setField4] = useState(''); // phone
  const [field5, setField5] = useState(''); // email
  const [field6, setField6] = useState('5'); // experienceYears
  const [field7, setField7] = useState('Indonesia, Inggris'); // languages

  const tabMeta: Record<
    MasterTab,
    {
      headerTitle: string;
      headerSubtitle: string;
      cardTitle: string;
      cardSubtitle: string;
      addLabel: string;
      searchPlaceholder: string;
    }
  > = {
    kota: {
      headerTitle: 'Data Master: Kota',
      headerSubtitle: 'Kelola daftar kota & provinsi destinasi wisata Nusantara',
      cardTitle: 'Daftar Kota',
      cardSubtitle: 'Kota yang masih dipakai destinasi tidak dapat dihapus',
      addLabel: 'Tambah Kota',
      searchPlaceholder: 'Cari nama kota atau provinsi...',
    },
    kategori: {
      headerTitle: 'Data Master: Kategori',
      headerSubtitle: 'Kelola kategori destinasi wisata untuk pengelompokan katalog',
      cardTitle: 'Daftar Kategori',
      cardSubtitle: 'Kategori yang masih dipakai destinasi tidak dapat dihapus',
      addLabel: 'Tambah Kategori',
      searchPlaceholder: 'Cari nama kategori...',
    },
    fasilitas: {
      headerTitle: 'Data Master: Fasilitas',
      headerSubtitle: 'Kelola daftar fasilitas pendukung yang tersedia di destinasi',
      cardTitle: 'Daftar Fasilitas',
      cardSubtitle: 'Fasilitas yang masih terpasang pada destinasi tidak dapat dihapus',
      addLabel: 'Tambah Fasilitas',
      searchPlaceholder: 'Cari nama fasilitas...',
    },
    'tour-guide': {
      headerTitle: 'Data Master: Tour Guide',
      headerSubtitle: 'Kelola profil dan kontak pemandu wisata bersertifikat Nusaloka',
      cardTitle: 'Daftar Tour Guide',
      cardSubtitle: 'Pemandu yang masih ditugaskan pada paket wisata aktif tidak dapat dihapus',
      addLabel: 'Tambah Tour Guide',
      searchPlaceholder: 'Cari nama atau kontak tour guide...',
    },
  };

  const openAdd = () => {
    setEditId(undefined);
    setField1('');
    setField2(tab === 'kategori' ? 'explore' : tab === 'fasilitas' ? 'check_circle' : '');
    setField3('');
    setField4('+62 812-0000-0000');
    setField5('pemandu@nusaloka.id');
    setField6('5');
    setField7('Indonesia, Inggris');
    setModalOpen(true);
  };

  const openEditCity = (c: (typeof cities)[0]) => {
    setEditId(c.id);
    setField1(c.name);
    setField2(c.province);
    setField3(c.description);
    setModalOpen(true);
  };

  const openEditCategory = (cat: (typeof categories)[0]) => {
    setEditId(cat.id);
    setField1(cat.name);
    setField2(cat.icon);
    setField3(cat.description);
    setModalOpen(true);
  };

  const openEditFacility = (fac: (typeof facilities)[0]) => {
    setEditId(fac.id);
    setField1(fac.name);
    setField2(fac.icon);
    setModalOpen(true);
  };

  const openEditGuide = (g: (typeof guides)[0]) => {
    setEditId(g.id);
    setField1(g.name);
    setField2(g.specialty);
    setField3(g.bio);
    setField4(g.phone);
    setField5(g.email);
    setField6(String(g.experienceYears));
    setField7(g.languages);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!field1.trim()) return;
    if (tab === 'kota') {
      saveCity({
        id: editId,
        name: field1.trim(),
        province: field2.trim(),
        description: field3.trim(),
      });
    } else if (tab === 'kategori') {
      saveCategory({
        id: editId,
        name: field1.trim(),
        icon: field2.trim() || 'explore',
        description: field3.trim(),
      });
    } else if (tab === 'fasilitas') {
      saveFacility({ id: editId, name: field1.trim(), icon: field2.trim() || 'check_circle' });
    } else {
      saveGuide({
        id: editId,
        name: field1.trim(),
        specialty: field2.trim() || 'Pemandu Wisata Umum',
        bio: field3.trim(),
        phone: field4.trim(),
        email: field5.trim(),
        experienceYears: Math.max(1, Number(field6) || 1),
        languages: field7.trim(),
      });
    }
    setModalOpen(false);
  };

  const handleDeleteClick = (id: string, label: string, usage: number) => {
    if (usage > 0) {
      const entity =
        tab === 'tour-guide' ? 'paket wisata aktif' : 'destinasi';
      showToast(
        `"${label}" masih digunakan oleh ${usage} ${entity} sehingga tidak dapat dihapus.`,
        'error',
      );
      return;
    }
    setDeleteConfirm({ id, label, usage });
  };

  const confirmDelete = () => {
    if (!deleteConfirm) return;
    if (tab === 'kota') deleteCity(deleteConfirm.id);
    else if (tab === 'kategori') deleteCategory(deleteConfirm.id);
    else if (tab === 'fasilitas') deleteFacility(deleteConfirm.id);
    else deleteGuide(deleteConfirm.id);
    setDeleteConfirm(null);
  };

  const filteredCities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cities.filter(
      (c) =>
        !q || c.name.toLowerCase().includes(q) || c.province.toLowerCase().includes(q),
    );
  }, [cities, searchQuery]);

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return categories.filter((c) => !q || c.name.toLowerCase().includes(q));
  }, [categories, searchQuery]);

  const filteredFacilities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return facilities.filter((f) => !q || f.name.toLowerCase().includes(q));
  }, [facilities, searchQuery]);

  const filteredGuides = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return guides.filter(
      (g) =>
        !q ||
        g.name.toLowerCase().includes(q) ||
        g.phone.toLowerCase().includes(q) ||
        g.specialty.toLowerCase().includes(q),
    );
  }, [guides, searchQuery]);

  const meta = tabMeta[tab];

  const formatCode = (prefix: string, idx: number) =>
    `${prefix}-${String(idx + 1).padStart(2, '0')}`;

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
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={meta.searchPlaceholder}
              className="w-full pl-10 pr-3.5 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-body-md text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
            />
          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">
          {tab === 'kota' && (
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low/70 border-b border-light-outline-variant text-label-md text-light-on-surface-variant">
                <tr>
                  <th className="py-3 px-6 font-semibold w-24">ID</th>
                  <th className="py-3 px-4 font-semibold">Nama Kota (nama_kota)</th>
                  <th className="py-3 px-4 font-semibold">Provinsi</th>
                  <th className="py-3 px-4 font-semibold">Status Penggunaan</th>
                  <th className="py-3 px-6 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant/70 text-body-md">
                {filteredCities.map((c, idx) => {
                  const usage = destinations.filter((d) => d.cityId === c.id).length;
                  return (
                    <tr key={c.id} className="hover:bg-light-surface-container-low/30">
                      <td className="py-3.5 px-6 font-mono text-label-md text-light-outline">
                        {formatCode('KT', idx)}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-light-on-surface">{c.name}</td>
                      <td className="py-3.5 px-4 text-light-on-surface-variant">{c.province}</td>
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
                            onClick={() => handleDeleteClick(c.id, c.name, usage)}
                            className="px-3 py-1.5 rounded-md bg-error-container/70 hover:bg-error-container text-on-error-container text-label-md font-semibold inline-flex items-center gap-1.5 transition-colors"
                          >
                            <span className="material-symbols-outlined text-[15px]">delete</span>
                            <span>Hapus</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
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
                {filteredCategories.map((cat, idx) => {
                  const usage = destinations.filter((d) => d.categoryId === cat.id).length;
                  return (
                    <tr key={cat.id} className="hover:bg-light-surface-container-low/30">
                      <td className="py-3.5 px-6 font-mono text-label-md text-light-outline">
                        {formatCode('KG', idx)}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-light-on-surface">
                        {cat.name}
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
                            onClick={() => handleDeleteClick(cat.id, cat.name, usage)}
                            className="px-3 py-1.5 rounded-md bg-error-container/70 hover:bg-error-container text-on-error-container text-label-md font-semibold inline-flex items-center gap-1.5 transition-colors"
                          >
                            <span className="material-symbols-outlined text-[15px]">delete</span>
                            <span>Hapus</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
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
                {filteredFacilities.map((fac, idx) => {
                  const usage = destinations.filter((d) => d.facilityIds.includes(fac.id)).length;
                  return (
                    <tr key={fac.id} className="hover:bg-light-surface-container-low/30">
                      <td className="py-3.5 px-6 font-mono text-label-md text-light-outline">
                        {formatCode('FS', idx)}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-light-on-surface">
                        {fac.name}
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
                            onClick={() => handleDeleteClick(fac.id, fac.name, usage)}
                            className="px-3 py-1.5 rounded-md bg-error-container/70 hover:bg-error-container text-on-error-container text-label-md font-semibold inline-flex items-center gap-1.5 transition-colors"
                          >
                            <span className="material-symbols-outlined text-[15px]">delete</span>
                            <span>Hapus</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          {tab === 'tour-guide' && (
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low/70 border-b border-light-outline-variant text-label-md text-light-on-surface-variant">
                <tr>
                  <th className="py-3 px-6 font-semibold w-24">ID</th>
                  <th className="py-3 px-4 font-semibold">Nama Tour Guide</th>
                  <th className="py-3 px-4 font-semibold">Kontak</th>
                  <th className="py-3 px-4 font-semibold">Status Penugasan</th>
                  <th className="py-3 px-6 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant/70 text-body-md">
                {filteredGuides.map((g, idx) => {
                  const usage = packages.filter((p) => p.guideId === g.id).length;
                  return (
                    <tr key={g.id} className="hover:bg-light-surface-container-low/30">
                      <td className="py-3.5 px-6 font-mono text-label-md text-light-outline">
                        {formatCode('TG', idx)}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-light-on-surface">{g.name}</div>
                        <div className="text-label-sm text-light-outline">{g.specialty}</div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-label-md text-light-on-surface whitespace-nowrap">
                        {g.phone}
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
                            onClick={() => handleDeleteClick(g.id, g.name, usage)}
                            className="px-3 py-1.5 rounded-md bg-error-container/70 hover:bg-error-container text-on-error-container text-label-md font-semibold inline-flex items-center gap-1.5 transition-colors"
                          >
                            <span className="material-symbols-outlined text-[15px]">delete</span>
                            <span>Hapus</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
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
              <div>
                <label className="block text-label-md text-light-on-surface-variant mb-1">
                  Nama *
                </label>
                <input
                  type="text"
                  required
                  value={field1}
                  onChange={(e) => setField1(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-md border border-light-outline-variant text-body-md"
                />
              </div>
              <div>
                <label className="block text-label-md text-light-on-surface-variant mb-1">
                  {tab === 'kota'
                    ? 'Provinsi'
                    : tab === 'tour-guide'
                      ? 'Spesialisasi'
                      : 'Nama Ikon Material (misal: sailing, wifi)'}
                </label>
                <input
                  type="text"
                  value={field2}
                  onChange={(e) => setField2(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-md border border-light-outline-variant text-body-md"
                />
              </div>

              {(tab === 'kota' || tab === 'kategori' || tab === 'tour-guide') && (
                <div>
                  <label className="block text-label-md text-light-on-surface-variant mb-1">
                    {tab === 'tour-guide' ? 'Profil Singkat / Bio' : 'Deskripsi'}
                  </label>
                  <textarea
                    rows={2}
                    value={field3}
                    onChange={(e) => setField3(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-md border border-light-outline-variant text-body-md"
                  />
                </div>
              )}

              {tab === 'tour-guide' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-label-md text-light-on-surface-variant mb-1">
                        Kontak / No. HP
                      </label>
                      <input
                        type="text"
                        value={field4}
                        onChange={(e) => setField4(e.target.value)}
                        className="w-full px-3 py-2 rounded-md border border-light-outline-variant text-body-md"
                      />
                    </div>
                    <div>
                      <label className="block text-label-md text-light-on-surface-variant mb-1">
                        Pengalaman (Thn)
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={field6}
                        onChange={(e) => setField6(e.target.value)}
                        className="w-full px-3 py-2 rounded-md border border-light-outline-variant text-body-md tabular-nums"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-label-md text-light-on-surface-variant mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      value={field5}
                      onChange={(e) => setField5(e.target.value)}
                      className="w-full px-3 py-2 rounded-md border border-light-outline-variant text-body-md"
                    />
                  </div>
                  <div>
                    <label className="block text-label-md text-light-on-surface-variant mb-1">
                      Bahasa Dikuasai
                    </label>
                    <input
                      type="text"
                      value={field7}
                      onChange={(e) => setField7(e.target.value)}
                      className="w-full px-3 py-2 rounded-md border border-light-outline-variant text-body-md"
                    />
                  </div>
                </>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-md border border-light-outline-variant text-label-lg font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md bg-light-primary text-light-on-primary text-label-lg font-semibold"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 rounded-md border border-light-outline-variant text-label-lg font-semibold"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="px-4 py-2 rounded-md bg-error text-on-error text-label-lg font-semibold"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};
