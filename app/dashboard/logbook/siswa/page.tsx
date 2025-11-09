'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { Search, Plus, Calendar, FileText, AlertTriangle, CheckCircle, Edit3, Trash2 } from 'lucide-react'
import { motion } from 'framer-motion'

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

export default function LogbookSiswaPage() {
  const [role, setRole] = useState('siswa')
  const [loading, setLoading] = useState(true)
  const [logbooks, setLogbooks] = useState<Logbook[]>([])
  const [q, setQ] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({
    tanggal: '',
    kegiatan: '',
    kendala: '',
    foto_url: ''
  })

  const fetchLogbooks = async () => {
    setLoading(true)
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        setLogbooks([])
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('logbook')
        .select('*')
        .eq('user_id', user.id)
        .order('tanggal', { ascending: false })

      if (error) console.error('fetchLogbooks siswa error:', error.message)
      else setLogbooks((data ?? []) as Logbook[])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const storedRole = localStorage.getItem('userRole') || 'siswa'
    setRole(storedRole)
    fetchLogbooks()
  }, [])

  if (role !== 'siswa') {
    return <div className="text-center mt-20 text-gray-200">Hanya siswa yang dapat mengakses halaman ini.</div>
  }

  const filtered = logbooks.filter((lb) => {
    const teks = `${lb.tanggal} ${lb.kegiatan} ${lb.kendala} ${lb.status} ${lb.catatan_guru}`.toLowerCase()
    return teks.includes(q.toLowerCase())
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSaveLogbook = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return alert('Login dulu!')

    setSaving(true)

    let error
    if (editId) {
      // Update logbook
      const { error: updateError } = await supabase
        .from('logbook')
        .update({
          tanggal: formData.tanggal,
          kegiatan: formData.kegiatan,
          kendala: formData.kendala,
          foto_url: formData.foto_url,
        })
        .eq('id', editId)
      error = updateError
    } else {
      // Tambah logbook baru
      const { error: insertError } = await supabase.from('logbook').insert([
        {
          user_id: user.id,
          tanggal: formData.tanggal,
          kegiatan: formData.kegiatan,
          kendala: formData.kendala,
          foto_url: formData.foto_url,
          status: 'Belum Diverifikasi',
        },
      ])
      error = insertError
    }

    setSaving(false)
    if (error) {
      console.error('Gagal menyimpan logbook:', error)
      alert('Gagal menyimpan logbook')
    } else {
      setShowForm(false)
      setEditId(null)
      setFormData({ tanggal: '', kegiatan: '', kendala: '', foto_url: '' })
      fetchLogbooks()
    }
  }

  const handleEdit = (logbook: Logbook) => {
    setFormData({
      tanggal: logbook.tanggal,
      kegiatan: logbook.kegiatan,
      kendala: logbook.kendala,
      foto_url: logbook.foto_url || ''
    })
    setEditId(logbook.id)
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Yakin ingin menghapus logbook ini?')) return
    const { error } = await supabase.from('logbook').delete().eq('id', id)
    if (error) {
      console.error('Gagal hapus logbook:', error)
      alert('Gagal menghapus logbook')
    } else {
      fetchLogbooks()
    }
  }

  return (
    <div className="p-6 text-gray-100">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-1">Logbook Saya</h1>
          <p className="text-gray-400 text-sm">Lihat dan kelola catatan kegiatanmu.</p>
        </div>
        <button
          onClick={() => {
            setEditId(null)
            setFormData({ tanggal: '', kegiatan: '', kendala: '', foto_url: '' })
            setShowForm(true)
          }}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 px-3 py-2 rounded-lg transition"
        >
          <Plus size={16} /> Tambah Logbook
        </button>
      </div>

      {/* Modal Form (Tambah/Edit) */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-neutral-950 p-6 rounded-2xl w-96 shadow-xl border border-neutral-800"
          >
            <h2 className="text-xl font-semibold mb-4 text-white">
              {editId ? 'Edit Logbook' : 'Tambah Logbook'}
            </h2>
            <input
              type="date"
              name="tanggal"
              value={formData.tanggal}
              onChange={handleInputChange}
              className="w-full mb-3 p-2 rounded bg-neutral-900 border border-neutral-800"
            />
            <textarea
              name="kegiatan"
              placeholder="Kegiatan"
              value={formData.kegiatan}
              onChange={handleInputChange}
              className="w-full mb-3 p-2 rounded bg-neutral-900 border border-neutral-800"
            />
            <textarea
              name="kendala"
              placeholder="Kendala"
              value={formData.kendala}
              onChange={handleInputChange}
              className="w-full mb-3 p-2 rounded bg-neutral-900 border border-neutral-800"
            />
            <input
              type="text"
              name="foto_url"
              placeholder="URL Foto (opsional)"
              value={formData.foto_url}
              onChange={handleInputChange}
              className="w-full mb-4 p-2 rounded bg-neutral-900 border border-neutral-800"
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowForm(false)} className="px-3 py-1 bg-gray-700 rounded">Batal</button>
              <button
                onClick={handleSaveLogbook}
                className="px-3 py-1 bg-blue-600 rounded text-white"
              >
                {saving ? 'Menyimpan...' : editId ? 'Perbarui' : 'Simpan'}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Search */}
      <div className="flex items-center gap-3 mb-6">
        <div className="flex items-center gap-2 bg-neutral-950 border border-neutral-800 px-3 py-2 rounded-md w-full md:w-1/2">
          <Search size={16} />
          <input
            placeholder="Cari kegiatan, kendala, status..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="bg-transparent outline-none w-full text-sm text-gray-200"
          />
        </div>
      </div>

      {/* Card Grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-48 bg-neutral-900 animate-pulse rounded-2xl border border-neutral-800"></div>
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((l) => (
            <motion.div
              key={l.id}
              whileHover={{ scale: 1.02 }}
              className="bg-neutral-950 border border-neutral-800 rounded-2xl p-4 shadow-md hover:shadow-blue-900/20 transition"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-blue-400 text-sm">
                  <Calendar size={14} /> {l.tanggal}
                </div>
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

              <div className="mt-2">
                <p className="text-gray-300 text-sm mb-2 flex items-center gap-1">
                  <FileText size={14} /> <span className="font-medium">Kegiatan:</span>
                </p>
                <p className="text-gray-400 text-sm mb-3">{l.kegiatan}</p>

                <p className="text-gray-300 text-sm mb-2 flex items-center gap-1">
                  <AlertTriangle size={14} /> <span className="font-medium">Kendala:</span>
                </p>
                <p className="text-gray-400 text-sm mb-3">{l.kendala}</p>

                <p className="text-gray-300 text-sm mb-1 flex items-center gap-1">
                  <CheckCircle size={14} /> <span className="font-medium">Catatan Guru:</span>
                </p>
                <p className="text-gray-400 text-sm italic mb-3">
                  {l.catatan_guru || '-'}
                </p>

                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => handleEdit(l)}
                    className="px-2 py-1  rounded flex items-center gap-1 text-xs"
                  >
                    <Edit3 size={12} /> Edit
                  </button>
                  <button
                    onClick={() => handleDelete(l.id)}
                    className="px-2 py-1 rounded flex items-center gap-1 text-xs"
                  >
                    <Trash2 size={12} /> Hapus
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center text-gray-500 italic py-6">Belum ada logbook</div>
      )}
    </div>
  )
}
