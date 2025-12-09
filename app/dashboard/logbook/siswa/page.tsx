'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { Search, Plus, Calendar, Edit3, Trash2, X } from 'lucide-react'
import { motion } from 'framer-motion'
import imageCompression from 'browser-image-compression'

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
  const [validationError, setValidationError] = useState('')
  const [imageFile, setImageFile] = useState<File | null>(null)

  // Pisahkan state preview untuk form & popup
  const [previewFormImage, setPreviewFormImage] = useState<string | null>(null)
  const [previewPopupImage, setPreviewPopupImage] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    tanggal: '',
    kegiatan: '',
    kendala: '',
    foto_url: ''
  })

  const isFormValid = formData.tanggal && formData.kegiatan && formData.kendala

  const [page, setPage] = useState(1)
  const perPage = 6
  const [totalPages, setTotalPages] = useState(1)

  const fetchLogbooks = async () => {
    setLoading(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        setLogbooks([])
        setLoading(false)
        return
      }

      const { count } = await supabase
        .from('logbook')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)

      setTotalPages(Math.ceil((count || 0) / perPage))

      const { data, error } = await supabase
        .from('logbook')
        .select('*')
        .eq('user_id', user.id)
        .order('tanggal', { ascending: false })
        .range((page - 1) * perPage, page * perPage - 1)

      if (!error) setLogbooks(data ?? [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const storedRole = localStorage.getItem('userRole') || 'siswa'
    setRole(storedRole)
    fetchLogbooks()
  }, [page])

  if (role !== 'siswa') {
    return <div className="text-center mt-20 text-gray-200">Hanya siswa yang dapat mengakses halaman ini.</div>
  }

  const filtered = logbooks.filter((lb) => {
    const teks = `${lb.tanggal} ${lb.kegiatan} ${lb.kendala} ${lb.status} ${lb.catatan_guru}`.toLowerCase()
    return teks.includes(q.toLowerCase())
  })

  // Handler file untuk form (client-side compress + preview)
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return

    const file = e.target.files[0]
    const compressedFile = await imageCompression(file, {
      maxWidthOrHeight: 800,
      maxSizeMB: 0.3,
      useWebWorker: true,
      fileType: "image/webp"
    })
    setImageFile(compressedFile)

    const reader = new FileReader()
    reader.onloadend = () => {
      setPreviewFormImage(reader.result as string) // preview khusus form
    }
    reader.readAsDataURL(compressedFile)
  }

  // Fungsi upload image saat submit
  // Nantinya bisa diganti ke API route yang buat thumbnail
  const uploadImage = async (file: File) => {
  const formData = new FormData()
  formData.append('file', file)

  const res = await fetch('/api/upload-logbook', {
    method: 'POST',
    body: formData
  })

  const data = await res.json()
  if (data.originalUrl) return data.originalUrl
  return ''
}


  const handleSaveLogbook = async () => {
    if (!isFormValid) {
      setValidationError('Harap isi semua data wajib terlebih dahulu.')
      return
    }

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return alert('Login dulu!')

    setSaving(true)

    if (imageFile) {
      const uploadedURL = await uploadImage(imageFile) // bisa diarahkan ke API route thumbnail
      formData.foto_url = uploadedURL
    }

    let error
    if (editId) {
      const { error: updateError } = await supabase
        .from('logbook')
        .update({
          tanggal: formData.tanggal,
          kegiatan: formData.kegiatan,
          kendala: formData.kendala,
          foto_url: formData.foto_url
        })
        .eq('id', editId)
      error = updateError
    } else {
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
    if (!error) {
      setShowForm(false)
      setEditId(null)
      setFormData({ tanggal: '', kegiatan: '', kendala: '', foto_url: '' })
      setImageFile(null)
      setPreviewFormImage(null)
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
    if (logbook.foto_url) setPreviewFormImage(logbook.foto_url) // preview form tetap ada
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Yakin ingin menghapus logbook ini?')) return
    const { error } = await supabase.from('logbook').delete().eq('id', id)
    if (!error) fetchLogbooks()
  }

  return (
    <div className="p-6 text-gray-100">

      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-1">Logbook Saya</h1>
          <p className="text-gray-400 text-sm">Lihat dan kelola catatan kegiatanmu.</p>
        </div>

        {!showForm && (
          <button
            onClick={() => {
              setEditId(null)
              setFormData({ tanggal: '', kegiatan: '', kendala: '', foto_url: '' })
              setShowForm(true)
            }}
            className="hidden md:flex items-center gap-2 bg-blue-600 hover:bg-blue-700 px-3 py-2 rounded-lg"
          >
            <Plus size={16} /> Tambah Logbook
          </button>
        )}
      </div>

      {!showForm && (
        <motion.button
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          onClick={() => {
            setEditId(null)
            setFormData({ tanggal: '', kegiatan: '', kendala: '', foto_url: '' })
            setShowForm(true)
          }}
          className="md:hidden fixed bottom-24 right-5 bg-blue-600 p-4 rounded-full shadow-xl hover:bg-blue-700 z-50"
        >
          <Plus size={26} />
        </motion.button>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <motion.div className="bg-neutral-950 p-6 rounded-2xl w-96 shadow-xl border border-neutral-800">
            <h2 className="text-xl font-semibold mb-4">{editId ? 'Edit Logbook' : 'Tambah Logbook'}</h2>

            <input type="date" name="tanggal" value={formData.tanggal} onChange={(e) => setFormData({ ...formData, tanggal: e.target.value })} className="w-full mb-3 p-2 rounded bg-neutral-900 border border-neutral-800" />
            <textarea name="kegiatan" placeholder="Kegiatan" value={formData.kegiatan} onChange={(e) => setFormData({ ...formData, kegiatan: e.target.value })} className="w-full mb-3 p-2 rounded bg-neutral-900 border border-neutral-800" />
            <textarea name="kendala" placeholder="Kendala" value={formData.kendala} onChange={(e) => setFormData({ ...formData, kendala: e.target.value })} className="w-full mb-3 p-2 rounded bg-neutral-900 border border-neutral-800" />

            <input type="file" accept="image/*" onChange={handleFileChange} className="w-full mb-2 p-2 rounded bg-neutral-900 border border-neutral-800" />

            {/* Preview gambar di bawah input file form */}
            {previewFormImage && (
              <img src={previewFormImage} alt="Preview" className="w-full max-h-40 object-cover rounded-lg mb-3" />
            )}

            {validationError && <p className="text-red-400 text-sm mb-3">{validationError}</p>}

            <div className="flex justify-end gap-2">
              <button onClick={() => setShowForm(false)} className="px-3 py-1 bg-gray-700 rounded">Batal</button>
              <button disabled={!isFormValid} onClick={handleSaveLogbook} className="px-3 py-1 bg-blue-600 rounded text-white disabled:opacity-50">
                {saving ? 'Menyimpan...' : editId ? 'Perbarui' : 'Simpan'}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      <div className="flex items-center gap-3 mb-6">
        <div className="flex items-center gap-2 bg-neutral-950 border border-neutral-800 px-3 py-2 rounded-md w-full md:w-1/2">
          <Search size={16} />
          <input placeholder="Cari kegiatan, kendala, status..." value={q} onChange={(e) => setQ(e.target.value)} className="bg-transparent w-full text-sm" />
        </div>
      </div>

      {!loading && filtered.length > 0 && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {filtered.map((l) => (
            <motion.div key={l.id} whileHover={{ scale: 1.02 }} className="relative bg-neutral-950 border border-neutral-800 rounded-2xl p-4 shadow-md">

              {l.foto_url && (
                <img
                  src={l.foto_url}
                  alt="Foto kegiatan"
                  loading="lazy"
                  className="w-full max-h-40 object-cover rounded-lg mb-3 cursor-pointer"
                  onClick={() => setPreviewPopupImage(l.foto_url ?? null)} // popup khusus
                />
              )}

              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-blue-400 text-sm">
                  <Calendar size={14} /> {l.tanggal}
                </div>
                <span className="px-2 py-1 rounded text-xs bg-yellow-600/30 text-yellow-400">{l.status}</span>
              </div>

              <p className="text-gray-400 text-sm mb-3">{l.kegiatan}</p>

              <div className="flex justify-end gap-2">
                <button onClick={() => handleEdit(l)} className="text-xs flex items-center gap-1"><Edit3 size={12}/> Edit</button>
                <button onClick={() => handleDelete(l.id)} className="text-xs text-red-400 flex items-center gap-1"><Trash2 size={12}/> Hapus</button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {loading && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="h-48 bg-neutral-900 animate-pulse rounded-2xl"></div>)}
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <div className="text-center text-gray-500 italic py-6">Belum ada logbook</div>
      )}

      {/* PAGINATION */}
      {!loading && totalPages > 1 && (
        <div className="flex justify-center items-center gap-4 mt-6">
          <button
            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
            disabled={page === 1}
            className="px-4 py-2 bg-neutral-800 rounded-md disabled:opacity-30"
          >
            Prev
          </button>

          <span className="text-gray-300">page {page} / {totalPages}</span>

          <button
            onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
            disabled={page === totalPages}
            className="px-4 py-2 bg-neutral-800 rounded-md disabled:opacity-30"
          >
            Next
          </button>
        </div>
      )}

      {/* POPUP PREVIEW IMAGE */}
      {previewPopupImage && (
        <div
          className="fixed inset-0 bg-black/70 flex items-center justify-center z-50"
          onClick={() => setPreviewPopupImage(null)}
        >
          <motion.img
            src={previewPopupImage}
            alt="Preview"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            className="max-h-[80vh] max-w-[90vw] rounded-lg shadow-lg"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            className="absolute top-5 right-5 text-white bg-gray-800/50 p-2 rounded-full hover:bg-gray-800"
            onClick={() => setPreviewPopupImage(null)}
          >
            <X size={20} />
          </button>
        </div>
      )}

    </div>
  )
}
