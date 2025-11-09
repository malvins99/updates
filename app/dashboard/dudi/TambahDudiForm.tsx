'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'

interface FormProps {
  onCancel: () => void
  onSubmit: (data: any) => Promise<void>
  defaultData?: any
}

export default function TambahDudiForm({ onCancel, onSubmit, defaultData }: FormProps) {
  const [formData, setFormData] = useState({
    nama: defaultData?.nama || '',
    alamat: defaultData?.alamat || '',
    telepon: defaultData?.telepon || '',
    email: defaultData?.email || '',
    penanggung_jawab: defaultData?.penanggung_jawab || '',
    jumlah_siswa: defaultData?.jumlah_siswa || 0, // kuota
  })
  const [loading, setLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: name === 'jumlah_siswa' ? Number(value) : value,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    await onSubmit(formData)
    setLoading(false)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 30 }}
      transition={{ duration: 0.3 }}
      className="bg-neutral-900 border border-neutral-800 rounded-2xl shadow-lg p-8 text-white min-h-[70vh]"
    >
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">
          {defaultData ? 'Edit Data DUDI' : 'Tambah Data DUDI'}
        </h2>
        <button
          onClick={onCancel}
          className="flex items-center gap-2 bg-neutral-800 hover:bg-neutral-700 px-4 py-2 rounded-md font-semibold"
        >
          <ArrowLeft size={18} /> Kembali
        </button>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <input
          type="text"
          placeholder="Nama Perusahaan"
          required
          value={formData.nama}
          onChange={handleChange}
          name="nama"
          className="p-3 bg-neutral-800 border border-neutral-700 rounded-md font-medium"
        />

        <input
          type="text"
          placeholder="Alamat Perusahaan"
          required
          value={formData.alamat}
          onChange={handleChange}
          name="alamat"
          className="p-3 bg-neutral-800 border border-neutral-700 rounded-md font-medium"
        />

        <input
          type="text"
          placeholder="Nomor Telepon"
          required
          value={formData.telepon}
          onChange={handleChange}
          name="telepon"
          className="p-3 bg-neutral-800 border border-neutral-700 rounded-md font-medium"
        />

        <input
          type="email"
          placeholder="Email Perusahaan"
          required
          value={formData.email}
          onChange={handleChange}
          name="email"
          className="p-3 bg-neutral-800 border border-neutral-700 rounded-md font-medium"
        />

        <input
          type="text"
          placeholder="Penanggung Jawab"
          required
          value={formData.penanggung_jawab}
          onChange={handleChange}
          name="penanggung_jawab"
          className="p-3 bg-neutral-800 border border-neutral-700 rounded-md font-medium"
        />

        <input
          type="number"
          placeholder="Kuota siswa magang"
          required
          value={formData.jumlah_siswa}
          onChange={handleChange}
          name="jumlah_siswa"
          className="p-3 bg-neutral-800 border border-neutral-700 rounded-md font-medium"
          min={0}
        />

        <button
          type="submit"
          disabled={loading}
          className="col-span-full bg-blue-600 hover:bg-blue-700 py-2 rounded-md font-bold mt-2 transition disabled:opacity-60"
        >
          {loading ? 'Menyimpan...' : 'Simpan Data'}
        </button>
      </form>
    </motion.div>
  )
}
