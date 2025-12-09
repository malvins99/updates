'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { motion } from 'framer-motion'
import {
  ClipboardList,
  CheckCircle,
  XCircle,
  Clock,
  Search,
  Edit3,
} from 'lucide-react'

interface Logbook {
  id: string
  user_id: string
  user_nama: string
  tanggal: string
  kegiatan: string
  kendala: string
  status: string
  catatan_guru?: string | null
  foto_url?: string | null
}

export default function LogbookGuruPage() {
  const [role, setRole] = useState('guru')
  const [loading, setLoading] = useState(true)
  const [logbooks, setLogbooks] = useState<Logbook[]>([])
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState('semua')

  const [editing, setEditing] = useState<Logbook | null>(null)
  const [catatan, setCatatan] = useState('')
  const [status, setStatus] = useState('')
  const [saving, setSaving] = useState(false)

  const [summary, setSummary] = useState({
    total: 0,
    disetujui: 0,
    ditolak: 0,
    belum: 0,
  })

  const [page, setPage] = useState(1)
  const perPage = 6
  const [totalPages, setTotalPages] = useState(1)

  // === STATE BARU UNTUK MODAL GAMBAR ===
  const [previewImage, setPreviewImage] = useState<string | null>(null)

  const fetchLogbooks = async () => {
    setLoading(true)
    try {
      const { count } = await supabase
        .from('logbook')
        .select('*', { count: 'exact', head: true })

      const total = count || 0
      setTotalPages(Math.ceil(total / perPage))

      const { data, error } = await supabase
        .from('logbook')
        .select('*')
        .order('tanggal', { ascending: false })
        .range((page - 1) * perPage, page * perPage - 1)

      if (!error) {
        const list = (data ?? []) as Logbook[]
        setLogbooks(list)
        updateSummary(list)
      }
    } finally {
      setLoading(false)
    }
  }

  const updateSummary = (list: Logbook[]) => {
    const total = list.length
    const disetujui = list.filter((l) =>
      l.status?.toLowerCase().includes('setuju')
    ).length
    const ditolak = list.filter((l) =>
      l.status?.toLowerCase().includes('tolak')
    ).length
    const belum = list.filter(
      (l) => !l.status || l.status.toLowerCase().includes('belum')
    ).length

    setSummary({ total, disetujui, ditolak, belum })
  }

  useEffect(() => {
    const storedRole = localStorage.getItem('userRole') || 'guru'
    setRole(storedRole)
    fetchLogbooks()
  }, [page])

  if (role !== 'guru') {
    return (
      <div className="text-center mt-20 text-gray-200">
        Hanya guru yang dapat mengakses halaman ini.
      </div>
    )
  }

  const filtered = logbooks.filter((l) => {
    const text = `${l.user_nama} ${l.kegiatan} ${l.kendala} ${l.status} ${l.catatan_guru}`.toLowerCase()
    const match = text.includes(q.toLowerCase())
    if (filter === 'semua') return match
    if (filter === 'belum')
      return match && (!l.status || l.status.toLowerCase().includes('belum'))
    if (filter === 'disetujui')
      return match && l.status?.toLowerCase().includes('setuju')
    if (filter === 'ditolak')
      return match && l.status?.toLowerCase().includes('tolak')
    return match
  })

  const handleSave = async () => {
    if (!editing) return
    setSaving(true)
    const { error } = await supabase
      .from('logbook')
      .update({ status, catatan_guru: catatan })
      .eq('id', editing.id)
    setSaving(false)
    if (!error) {
      setEditing(null)
      fetchLogbooks()
    }
  }

  return (
    <div className="p-6 text-gray-100">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-1 text-black">Verifikasi Logbook</h1>
          <p className="text-black text-sm">
            Guru dapat memverifikasi logbook siswa di sini.
          </p>
        </div>
      </div>

      {/* === RINCIAN RINGKASAN === */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-4 text-center">
          <div className="text-gray-400 text-sm mb-1">Total</div>
          <div className="text-2xl font-bold text-blue-400">{summary.total}</div>
        </div>
        <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-4 text-center">
          <div className="text-gray-400 text-sm mb-1">Disetujui</div>
          <div className="text-2xl font-bold text-green-400">{summary.disetujui}</div>
        </div>
        <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-4 text-center">
          <div className="text-gray-400 text-sm mb-1">Ditolak</div>
          <div className="text-2xl font-bold text-red-400">{summary.ditolak}</div>
        </div>
        <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-4 text-center">
          <div className="text-gray-400 text-sm mb-1">Belum Diverifikasi</div>
          <div className="text-2xl font-bold text-yellow-400">{summary.belum}</div>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-6">
        <div className="flex items-center gap-2 bg-neutral-950 border border-neutral-800 px-3 py-2 rounded-md w-full md:w-1/2">
          <Search size={16} />
          <input
            placeholder="Cari nama, kegiatan, kendala..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="bg-transparent outline-none w-full text-sm text-gray-200"
          />
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="bg-neutral-950 border border-neutral-800 px-3 py-2 rounded-md text-sm"
        >
          <option value="semua">Semua</option>
          <option value="belum">Belum Diverifikasi</option>
          <option value="disetujui">Disetujui</option>
          <option value="ditolak">Ditolak</option>
        </select>
      </div>

      {/* Grid Card */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="h-56 bg-neutral-900 animate-pulse rounded-2xl border border-neutral-800"
            />
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {filtered.map((l) => (
              <motion.div
                key={l.id}
                whileHover={{ scale: 1.02 }}
                className="bg-neutral-950 border border-neutral-800 rounded-2xl p-4 shadow-md hover:shadow-blue-900/20 transition"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="text-blue-400 font-medium">{l.user_nama}</div>
                  <span
                    className={`px-2 py-1 rounded text-xs ${
                      l.status?.toLowerCase().includes('setuju')
                        ? 'bg-green-600/30 text-green-400'
                        : l.status?.toLowerCase().includes('tolak')
                        ? 'bg-red-600/30 text-red-400'
                        : 'bg-yellow-600/30 text-yellow-400'
                    }`}
                  >
                    {l.status || 'Belum Diverifikasi'}
                  </span>
                </div>
                <div className="text-sm text-gray-400 mb-3 flex items-center gap-2">
                  <Clock size={14} /> {l.tanggal}
                </div>

                {/* ==== FOTO (BARU) ==== */}
                {l.foto_url && (
                  <img
                    src={l.foto_url}
                    alt="Foto Logbook"
                    className="w-full h-40 object-cover rounded-lg mb-3 border border-neutral-800 cursor-pointer"
                    onClick={() => setPreviewImage(l.foto_url!)}
                  />
                )}

                <p className="text-gray-300 text-sm font-semibold mb-1">
                  Kegiatan:
                </p>
                <p className="text-gray-400 text-sm mb-2">{l.kegiatan}</p>

                <p className="text-gray-300 text-sm font-semibold mb-1">
                  Kendala:
                </p>
                <p className="text-gray-400 text-sm mb-3">{l.kendala}</p>

                <p className="text-gray-300 text-sm font-semibold mb-1">
                  Catatan Guru:
                </p>
                <p className="text-gray-400 text-sm italic mb-3">
                  {l.catatan_guru || '-'}
                </p>

                <div className="flex justify-end">
                  <button
                    onClick={() => {
                      setEditing(l)
                      setCatatan(l.catatan_guru || '')
                      setStatus(l.status || '')
                    }}
                    className="flex items-center gap-1 text-blue-400 hover:text-blue-300 text-sm"
                  >
                    <Edit3 size={14} /> Ubah Status
                  </button>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Pagination */}
          <div className="flex justify-center items-center gap-2 mt-4">
            <button
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
              className="px-3 py-1 bg-neutral-800 rounded disabled:opacity-50"
            >
              Prev
            </button>
            <span className="text-sm text-black ">
              Page {page} of {totalPages}
            </span>
            <button
              disabled={page === totalPages}
              onClick={() => setPage(page + 1)}
              className="px-3 py-1 bg-neutral-800 rounded disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      ) : (
        <div className="text-center text-gray-500 italic py-6">
          Tidak ada logbook ditemukan
        </div>
      )}

      {/* ==== POPUP PREVIEW GAMBAR ==== */}
     {previewImage && (
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 cursor-pointer"
            onClick={() => setPreviewImage(null)}
          >
            <motion.img
              src={previewImage}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="max-h-[90vh] max-w-[90vw] rounded-xl shadow-lg cursor-default"
              onClick={(e) => e.stopPropagation()} // supaya klik gambar tidak menutup
            />
          </div>
        )}


      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setEditing(null)}
          />
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="relative z-10 bg-neutral-950 p-6 rounded-2xl w-full max-w-md border border-neutral-800"
          >
            <h2 className="text-lg font-semibold mb-4 text-white">
              Verifikasi Logbook — {editing.user_nama}
            </h2>

            <label className="text-sm text-gray-300 mb-1 block">
              Status Logbook
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full mb-3 p-2 rounded bg-neutral-900 border border-neutral-800 text-sm"
            >
              <option value="Belum Diverifikasi">Belum Diverifikasi</option>
              <option value="Disetujui">Disetujui</option>
              <option value="Ditolak">Ditolak</option>
            </select>

            <label className="text-sm text-gray-300 mb-1 block">
              Catatan Guru
            </label>
            <textarea
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              className="w-full mb-4 p-2 rounded bg-neutral-900 border border-neutral-800 text-sm"
              rows={4}
            />

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setEditing(null)}
                className="px-3 py-1 bg-neutral-800 rounded"
              >
                Batal
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-3 py-1 bg-blue-600 rounded text-white"
              >
                {saving ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}
