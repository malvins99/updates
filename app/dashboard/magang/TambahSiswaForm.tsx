'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'

interface FormProps {
  onCancel: () => void
  onSubmit: (data: any) => Promise<any>
  defaultData?: any
}

export default function TambahSiswaForm({ onCancel, onSubmit, defaultData }: FormProps) {
  const [formData, setFormData] = useState({
    siswa_id: defaultData?.siswa_id || '',
    kelas: defaultData?.kelas || '',
    telepon: defaultData?.telepon || '',
    alamat: defaultData?.alamat || '',
    nis: defaultData?.nis || '',
    jurusan: defaultData?.jurusan || '',
    email: defaultData?.email || '',
    dudi_id: defaultData?.dudi_id || '',
    periode_mulai: defaultData?.periode_mulai || '',
    periode_selesai: defaultData?.periode_selesai || '',
    status: defaultData?.status || 'pending',
    nilai: defaultData?.nilai || ''
  })

  const [dudiList, setDudiList] = useState<{ id: string; nama: string }[]>([])
  const [siswaList, setSiswaList] = useState<{ id: string; nama: string }[]>([])

  useEffect(() => {
    const fetchDudi = async () => {
      const { data } = await supabase.from('dudi').select('id, nama')
      setDudiList(data || [])
    }

    const fetchSiswa = async () => {
      const { data } = await supabase.from('siswa').select('id, nama')
      setSiswaList(data || [])
    }

    fetchDudi()
    fetchSiswa()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const cleanData = {
      ...formData,
      dudi_id: formData.dudi_id || null
    }

    await onSubmit(cleanData)
    onCancel()
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 30 }}
      transition={{ duration: 0.3 }}
      className="bg-neutral-950 border border-neutral-800 rounded-2xl shadow-lg p-8 text-white min-h-[80vh]"
    >
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">
          {defaultData ? 'Edit Data Siswa' : 'Tambah Data Siswa'}
        </h2>
        <button
          onClick={onCancel}
          className="flex items-center gap-2 bg-neutral-800 hover:bg-neutral-700 px-4 py-2 rounded-md font-semibold"
        >
          <ArrowLeft size={18} /> Kembali
        </button>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <select
          required
          value={formData.siswa_id}
          onChange={(e) => setFormData({ ...formData, siswa_id: e.target.value })}
          className="p-3 bg-neutral-800 border border-neutral-700 rounded-md font-medium"
        >
          <option value="">Pilih Siswa</option>
          {siswaList.map((s) => (
            <option key={s.id} value={s.id}>
              {s.nama}
            </option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Kelas"
          value={formData.kelas}
          onChange={(e) => setFormData({ ...formData, kelas: e.target.value })}
          className="p-3 bg-neutral-800 border border-neutral-700 rounded-md font-medium"
        />
        <input
          type="text"
          placeholder="Telepon"
          value={formData.telepon}
          onChange={(e) => setFormData({ ...formData, telepon: e.target.value })}
          className="p-3 bg-neutral-800 border border-neutral-700 rounded-md font-medium"
        />
        <input
          type="text"
          placeholder="Alamat"
          value={formData.alamat}
          onChange={(e) => setFormData({ ...formData, alamat: e.target.value })}
          className="p-3 bg-neutral-800 border border-neutral-700 rounded-md font-medium"
        />
        <input
          type="text"
          placeholder="NIS"
          value={formData.nis}
          onChange={(e) => setFormData({ ...formData, nis: e.target.value })}
          className="p-3 bg-neutral-800 border border-neutral-700 rounded-md font-medium"
        />
        <input
          type="text"
          placeholder="Jurusan"
          value={formData.jurusan}
          onChange={(e) => setFormData({ ...formData, jurusan: e.target.value })}
          className="p-3 bg-neutral-800 border border-neutral-700 rounded-md font-medium"
        />
        <input
          type="email"
          placeholder="Email"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          className="p-3 bg-neutral-800 border border-neutral-700 rounded-md font-medium"
        />

        <select
          required
          value={formData.dudi_id}
          onChange={(e) => setFormData({ ...formData, dudi_id: e.target.value })}
          className="p-3 bg-neutral-800 border border-neutral-700 rounded-md font-medium"
        >
          <option value="">Pilih DUDI</option>
          {dudiList.map((d) => (
            <option key={d.id} value={d.id}>
              {d.nama}
            </option>
          ))}
        </select>

        <div className="flex gap-2 col-span-2">
          <input
            type="date"
            value={formData.periode_mulai}
            onChange={(e) => setFormData({ ...formData, periode_mulai: e.target.value })}
            className="p-3 bg-neutral-800 border border-neutral-700 rounded-md font-medium w-1/2"
          />
          <input
            type="date"
            value={formData.periode_selesai}
            onChange={(e) => setFormData({ ...formData, periode_selesai: e.target.value })}
            className="p-3 bg-neutral-800 border border-neutral-700 rounded-md font-medium w-1/2"
          />
        </div>

        <select
          value={formData.status}
          onChange={(e) => setFormData({ ...formData, status: e.target.value })}
          className="p-3 bg-neutral-800 border border-neutral-700 rounded-md font-medium col-span-2"
        >
          <option value="pending">Pending</option>
          <option value="aktif">Aktif</option>
          <option value="selesai">Selesai</option>
        </select>

        {/* 🟦 Tambahan kolom nilai */}
        <input
          type="number"
          placeholder="Nilai Siswa Magang"
          value={formData.nilai}
          onChange={(e) => setFormData({ ...formData, nilai: e.target.value })}
          className="p-3 bg-neutral-800 border border-neutral-700 rounded-md font-medium col-span-2"
          min="0"
          max="100"
        />

        <button
          type="submit"
          className="col-span-full bg-blue-600 hover:bg-blue-700 py-2 rounded-md font-bold mt-2 transition"
        >
          {defaultData ? 'Update Data' : 'Simpan Data'}
        </button>
      </form>
    </motion.div>
  )
}
