'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { motion } from 'framer-motion'
import { Building2, Users, Calendar, ClipboardCheck } from 'lucide-react'

export default function MagangSiswaPage() {
  const [dataMagang, setDataMagang] = useState<any | null>(null)
  const [loading, setLoading] = useState(true)

  const userId = typeof window !== 'undefined' ? localStorage.getItem('userId') : null

  useEffect(() => {
    if (userId) fetchDataMagang(userId)
  }, [userId])

  const fetchDataMagang = async (id: string) => {
    setLoading(true)
    const { data, error } = await supabase
      .from('siswa_magang')
      .select(`
        *,
        dudi:nama,
        dudi_alamat:alamat
      `)
      .eq('siswa_id', id)
      .maybeSingle()

    if (error) {
      console.error('Error fetch magang:', error)
      setDataMagang(null)
    } else {
      setDataMagang(data)
    }
    setLoading(false)
  }

  if (loading) {
    return <div className="p-6 text-gray-400">Memuat data magang...</div>
  }

  if (!dataMagang) {
    return (
      <div className="p-6 text-gray-400">
        Belum ada data magang. Silakan melamar di menu <span className="text-blue-400">DUDI</span>.
      </div>
    )
  }

  const statusWarna =
    dataMagang.status === 'aktif'
      ? 'bg-green-600/20 text-green-400'
      : dataMagang.status === 'pending'
      ? 'bg-yellow-600/20 text-yellow-400'
      : 'bg-red-600/20 text-red-400'

  return (
    <div className="p-8 text-gray-100">
      <h1 className="text-3xl font-bold mb-2">Status Magang Saya</h1>
      <p className="text-gray-400 mb-8">
        Lihat informasi detail tempat dan status magang Anda
      </p>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-3xl bg-neutral-950 border border-neutral-800 rounded-2xl p-6 shadow-lg"
      >
        <h2 className="text-lg font-semibold mb-4">📘 Data Magang</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 text-sm">
          <div>
            <p className="text-gray-400">Nama Siswa</p>
            <p className="font-medium text-white">{dataMagang.nama}</p>
          </div>
          <div>
            <p className="text-gray-400">NIS</p>
            <p className="font-medium text-white">{dataMagang.nis}</p>
          </div>
          <div>
            <p className="text-gray-400">Kelas</p>
            <p className="font-medium text-white">{dataMagang.kelas}</p>
          </div>
          <div>
            <p className="text-gray-400">Jurusan</p>
            <p className="font-medium text-white">{dataMagang.jurusan}</p>
          </div>
          <div>
            <p className="text-gray-400">Nama Perusahaan</p>
            <p className="font-medium text-white">{dataMagang.dudi_nama || '-'}</p>
          </div>
          <div>
            <p className="text-gray-400">Alamat Perusahaan</p>
            <p className="font-medium text-white">{dataMagang.dudi_alamat || '-'}</p>
          </div>
          <div>
            <p className="text-gray-400">Periode Magang</p>
            <p className="font-medium text-white">
              {dataMagang.periode_mulai
                ? `${new Date(dataMagang.periode_mulai).toLocaleDateString()} s.d. ${new Date(
                    dataMagang.periode_selesai
                  ).toLocaleDateString()}`
                : '-'}
            </p>
          </div>
          <div>
            <p className="text-gray-400">Status</p>
            <p
              className={`font-semibold px-3 py-1 rounded-lg inline-block text-xs ${statusWarna}`}
            >
              {dataMagang.status?.toUpperCase() || '-'}
            </p>
          </div>
          <div>
            <p className="text-gray-400">Nilai Akhir</p>
            <p className="font-medium text-white">
              {dataMagang.nilai ?? '-'}
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
