'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { motion } from 'framer-motion'

export default function MagangSiswaPage() {
  const [dataMagang, setDataMagang] = useState<any | null>(null)
  const [loading, setLoading] = useState(true)

  const userId =
    typeof window !== 'undefined' ? localStorage.getItem('userId') : null

  console.log('Current userId from localStorage:', userId)

  const fetchDataMagang = async (id: string) => {
    console.log('Fetching data magang for userId:', id)
    setLoading(true)
    try {
      // Ambil data siswa
      const { data: siswa, error: errSiswa } = await supabase
        .from('siswa')
        .select('id, nama, nis, kelas, jurusan')
        .eq('user_id', id)
        .maybeSingle()

      console.log('Siswa data:', siswa, 'Error:', errSiswa)

      if (!siswa) {
        setDataMagang(null)
        setLoading(false)
        return
      }

      // Ambil data magang siswa
      const { data, error } = await supabase
        .from('siswa_magang')
        .select(`
          id, siswa_id, nama, nis, kelas, jurusan, periode_mulai, periode_selesai, status, nilai,
          dudi_id,
          dudi (id, nama, telepon, email, penanggung_jawab, alamat)
        `)
        .eq('siswa_id', siswa.id)

      console.log('Magang data fetched:', data, 'Error:', error)

      // Jika data lebih dari 1, ambil yang terbaru (atau sesuai logika kamu)
      const latestData = Array.isArray(data) ? data[0] ?? null : data ?? null

      setDataMagang(latestData)
    } catch (err) {
      console.error('Exception fetchDataMagang:', err)
      setDataMagang(null)
    }
    setLoading(false)
  }

  useEffect(() => {
    if (userId) fetchDataMagang(userId)
  }, [userId])

  // 🔹 Realtime listener
  useEffect(() => {
    if (!userId) return
    let unsubscribe: (() => void) | null = null

    const setupRealtime = async () => {
      const { data: siswa } = await supabase
        .from('siswa')
        .select('id')
        .eq('user_id', userId)
        .maybeSingle()

      if (!siswa) return
      console.log('Realtime listener setup for siswa:', siswa.id)

      const channel = supabase
        .channel('realtime-magang')
        .on(
          'postgres_changes',
          { event: 'UPDATE', schema: 'public', table: 'siswa_magang' },
          (payload) => {
            console.log('Realtime payload received:', payload)
            const newRecord = payload.new as { siswa_id: string }
            if (newRecord?.siswa_id === siswa.id) {
              console.log('Update detected for this siswa, refreshing data...')
              fetchDataMagang(userId)
            }
          }
        )
        .subscribe()

      unsubscribe = () => {
        console.log('Unsubscribing realtime channel')
        channel.unsubscribe()
      }
    }

    setupRealtime()
    return () => unsubscribe?.()
  }, [userId])

  if (loading) return <div className="p-6 text-gray-400">Memuat data magang...</div>

  const dm = dataMagang ?? {
    nama: '-', nis: '-', kelas: '-', jurusan: '-', periode_mulai: null,
    periode_selesai: null, status: 'tidak ada', nilai: '-', dudi: { nama: '-', alamat: '-' }
  }

  console.log('DataMagang final rendering:', dm)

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
            <p className="font-medium text-white">{dm.nama}</p>
          </div>

          <div>
            <p className="text-gray-400">NIS</p>
            <p className="font-medium text-white">{dm.nis}</p>
          </div>

          <div>
            <p className="text-gray-400">Kelas</p>
            <p className="font-medium text-white">{dm.kelas}</p>
          </div>

          <div>
            <p className="text-gray-400">Jurusan</p>
            <p className="font-medium text-white">{dm.jurusan}</p>
          </div>

          <div>
            <p className="text-gray-400">Nama Perusahaan</p>
            <p className="font-medium text-white">{dm.dudi?.nama}</p>
          </div>

          <div>
            <p className="text-gray-400">Alamat Perusahaan</p>
            <p className="font-medium text-white">{dm.dudi?.alamat}</p>
          </div>

          <div>
            <p className="text-gray-400">Periode Magang</p>
            <p className="font-medium text-white">
              {dm.periode_mulai
                ? `${new Date(dm.periode_mulai).toLocaleDateString()} s.d. ${new Date(dm.periode_selesai).toLocaleDateString()}`
                : '-'}
            </p>
          </div>

          <div>
            <p className="text-gray-400">Status</p>
            <p
              className={`font-semibold px-3 py-1 rounded-lg inline-block text-xs ${
                dm.status === 'aktif'
                  ? 'bg-green-600/20 text-green-400'
                  : dm.status === 'pending'
                  ? 'bg-yellow-600/20 text-yellow-400'
                  : 'bg-red-600/20 text-red-400'
              }`}
            >
              {dm.status?.toUpperCase()}
            </p>
          </div>

          <div>
            <p className="text-gray-400">Nilai Akhir</p>
            <p className="font-medium text-white">{dm.nilai}</p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
