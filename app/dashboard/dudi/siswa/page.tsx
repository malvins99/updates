'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { motion } from 'framer-motion'
import { Building2, Phone, User, Info, Search, Filter } from 'lucide-react'

export default function DudiSiswaPage() {
  const [dudiList, setDudiList] = useState<any[]>([])
  const [filteredList, setFilteredList] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedDudi, setSelectedDudi] = useState<any | null>(null)
  const [user, setUser] = useState<any | null>(null)
  const [sudahMelamar, setSudahMelamar] = useState(false)

  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('semua')

  useEffect(() => {
    const userData = {
      id: localStorage.getItem('userId'),
      nama: localStorage.getItem('userNama'),
      email: localStorage.getItem('userEmail'),
      role: localStorage.getItem('userRole'),
    }
    setUser(userData)
    if (userData.id) cekLamaran(userData.id)
    fetchDudi()
  }, [])

  // Ambil semua data DUDI
  const fetchDudi = async () => {
    setLoading(true)
    const { data, error } = await supabase.from('dudi').select('*')
    if (!error) {
      setDudiList(data || [])
      setFilteredList(data || [])
    }
    setLoading(false)
  }

  // Cek apakah siswa sudah melamar
  const cekLamaran = async (id: string) => {
    const { data } = await supabase
      .from('siswa_magang')
      .select('*')
      .eq('siswa_id', id)
      .maybeSingle()

    if (data) setSudahMelamar(true)
  }

  // Proses melamar magang
  const handleLamar = async (dudiId: string) => {
    if (!user?.id) return alert('Login dulu!')
    if (sudahMelamar) return alert('Kamu sudah melamar di DUDI lain.')

    // Ambil data siswa
    const { data: siswa, error: errSiswa } = await supabase
      .from('siswa')
      .select('id, nama, nis, kelas, jurusan')
      .eq('id', user.id)
      .maybeSingle()

    if (errSiswa || !siswa) return alert('Gagal mengambil data siswa.')

    // Ambil data DUDI
    const { data: dudi } = await supabase
      .from('dudi')
      .select('id, nama, alamat, jumlah_siswa, kuota')
      .eq('id', dudiId)
      .maybeSingle()

    if (!dudi) return alert('DUDI tidak ditemukan.')

    if ((dudi.jumlah_siswa ?? 0) >= (dudi.kuota ?? 0)) {
      return alert('Kuota magang sudah penuh.')
    }

    // Insert ke siswa_magang
    const { error } = await supabase.from('siswa_magang').insert([
      {
        siswa_id: siswa.id,        // UUID asli
        nama: siswa.nama,
        nis: siswa.nis,
        kelas: siswa.kelas,
        jurusan: siswa.jurusan,
        dudi_id: dudi.id,          // UUID asli
        dudi_nama: dudi.nama,
        dudi_alamat: dudi.alamat,
        status: 'pending',
        periode_mulai: null,
        periode_selesai: null,
        nilai: null,
      },
    ])
    if (error) return alert('Gagal melamar.')

    // Update jumlah_siswa di DUDI
    await supabase
      .from('dudi')
      .update({ jumlah_siswa: (dudi.jumlah_siswa ?? 0) + 1 })
      .eq('id', dudi.id)

    setSudahMelamar(true)
    alert('Lamaran berhasil dikirim!')

    // Redirect ke halaman magang siswa
    window.location.href = '/dashboard/magang/siswa'
  }

  // 🔍 Filter & Search logic
  useEffect(() => {
    let hasil = [...dudiList]

    if (searchTerm.trim() !== '') {
      hasil = hasil.filter(
        (dudi) =>
          dudi.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
          dudi.alamat.toLowerCase().includes(searchTerm.toLowerCase()) ||
          dudi.penanggung_jawab.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    if (filterStatus === 'tersedia') {
      hasil = hasil.filter((dudi) => (dudi.kuota ?? 0) > (dudi.jumlah_siswa ?? 0))
    } else if (filterStatus === 'penuh') {
      hasil = hasil.filter((dudi) => (dudi.kuota ?? 0) <= (dudi.jumlah_siswa ?? 0))
    }

    setFilteredList(hasil)
  }, [searchTerm, filterStatus, dudiList])

  return (
    <div className="p-8 text-gray-100">
      <h1 className="text-3xl font-bold mb-6">Daftar DUDI Tersedia</h1>

      {/* 🔍 Search & Filter */}
      <div className="flex flex-wrap gap-3 mb-6 items-center">
        <div className="relative flex-1 min-w-[250px]">
          <Search size={18} className="absolute left-3 top-2.5 text-gray-400" />
          <input
            type="text"
            placeholder="Cari nama, alamat, atau penanggung jawab..."
            className="bg-neutral-900 border border-neutral-800 rounded-lg pl-10 pr-3 py-2 w-full text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-blue-600"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex items-center bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2">
          <Filter size={18} className="text-gray-400 mr-2" />
          <select
            className="bg-transparent text-gray-200 text-sm focus:outline-none"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="semua">Semua</option>
            <option value="tersedia">Kuota Tersedia</option>
            <option value="penuh">Kuota Penuh</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-gray-400">Memuat data...</div>
      ) : filteredList.length === 0 ? (
        <div className="text-gray-400 italic">Tidak ada DUDI ditemukan.</div>
      ) : (
        <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-neutral-700 scrollbar-track-neutral-900">
          {filteredList.map((dudi) => (
            <motion.div
              key={dudi.id}
              whileHover={{ scale: 1.03 }}
              className="min-w-[260px] max-w-[260px] bg-neutral-950 border border-neutral-800 rounded-2xl p-5 shadow-md hover:shadow-blue-900/20 transition flex flex-col justify-between"
            >
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2 mb-2">
                  <Building2 size={20} className="text-blue-500" /> {dudi.nama}
                </h2>

                <p className="text-sm text-gray-400 flex items-center gap-1 mb-1">
                  <User size={14} /> {dudi.penanggung_jawab || '-'}
                </p>

                <p className="text-sm text-gray-400 flex items-center gap-1 mb-2">
                  <Phone size={14} /> {dudi.telepon || '-'}
                </p>

                <p className="text-gray-400 text-sm leading-relaxed line-clamp-4">
                  {dudi.deskripsi ||
                    'Perusahaan ini menyediakan kesempatan magang bagi siswa untuk mengembangkan keterampilan profesional.'}
                </p>
              </div>

              <div className="flex flex-col gap-2 mt-4">
                <div className="text-sm text-gray-400 border border-neutral-700 rounded-md px-3 py-1 text-center">
                  Kuota: {dudi.jumlah_siswa ?? 0}/{dudi.kuota ?? 0}
                </div>

                <button
                  onClick={() => setSelectedDudi(dudi)}
                  className="bg-gray-800 hover:bg-gray-700 text-white px-3 py-2 rounded-md text-sm flex items-center justify-center gap-1"
                >
                  <Info size={14} /> Detail
                </button>

                <button
                  disabled={sudahMelamar || (dudi.jumlah_siswa ?? 0) >= (dudi.kuota ?? 0)}
                  onClick={() => handleLamar(dudi.id)}
                  className={`px-3 py-2 rounded-md text-sm font-semibold ${
                    sudahMelamar
                      ? 'bg-neutral-700 text-gray-400 cursor-not-allowed'
                      : 'bg-blue-600 hover:bg-blue-700 text-white'
                  }`}
                >
                  {sudahMelamar
                    ? 'Sudah Melamar'
                    : (dudi.jumlah_siswa ?? 0) >= (dudi.kuota ?? 0)
                    ? 'Kuota Penuh'
                    : 'Lamar Sekarang'}
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Pop-up Detail */}
      {selectedDudi && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-neutral-950 border border-neutral-800 rounded-2xl p-6 w-[400px] shadow-xl"
          >
            <h2 className="text-xl font-bold mb-3 text-white">
              {selectedDudi.nama}
            </h2>
            <p className="text-gray-400 text-sm leading-relaxed mb-4">
              {selectedDudi.deskripsi ||
                'Perusahaan ini menyediakan kesempatan magang bagi siswa untuk mengembangkan keterampilan profesional di lingkungan kerja nyata.'}
            </p>

            <div className="flex justify-end">
              <button
                onClick={() => setSelectedDudi(null)}
                className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-md text-sm"
              >
                Tutup
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}
