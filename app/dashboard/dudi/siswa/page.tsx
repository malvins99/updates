'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { Building2, Phone, User, Info, Search, Filter } from 'lucide-react'

export default function DudiSiswaPage() {
  const router = useRouter() 
  const [dudiList, setDudiList] = useState<any[]>([])
  const [filteredList, setFilteredList] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedDudi, setSelectedDudi] = useState<any | null>(null)
  const [user, setUser] = useState<any | null>(null)
  const [sudahMelamar, setSudahMelamar] = useState(false)

  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('semua')

  // Pagination
  const [page, setPage] = useState(1)
  const [limit] = useState(6)
  const [totalPages, setTotalPages] = useState(1)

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
  }, [page])

  const fetchDudi = async () => {
    setLoading(true)
    const { count: totalCount } = await supabase
      .from('dudi')
      .select('id', { count: 'exact', head: true })

    setTotalPages(Math.ceil((totalCount || 0) / limit))

    const { data, error } = await supabase
      .from('dudi')
      .select('*')
      .range((page - 1) * limit, page * limit - 1)

    if (!error) {
      setDudiList(data || [])
      setFilteredList(data || [])
    }
    setLoading(false)
  }

  // 🔹 Cek lamaran siswa
  const cekLamaran = async (id: string) => {
    const { data } = await supabase
      .from('siswa_magang')
      .select('*')
      .eq('siswa_id', id)
      .maybeSingle()

    setSudahMelamar(!!data)
  }

  const handleLamar = async (dudiId: string) => {
    console.log('User ID:', user.id);

    if (!user?.id) return alert('Login dulu!')
    if (sudahMelamar) return alert('Kamu sudah melamar di DUDI lain.')

    const { data: siswa, error: errSiswa } = await supabase
      .from('siswa')
      .select('id, nama, nis, kelas, jurusan')
      .eq('user_id', user.id)
      .maybeSingle()

      console.log('Siswa data:', siswa);
      console.log('Siswa error:', errSiswa);

    if (errSiswa || !siswa) return alert('Gagal mengambil data siswa.')

    const { data: dudi, error: errDudi } = await supabase
        .from('dudi')
        .select('id, nama, kuota, jumlah_siswa, alamat')
        .eq('id', dudiId)
        .maybeSingle();

      console.log('DUDI data:', dudi);
      console.log('DUDI error:', errDudi);


    if (!dudi) return alert('DUDI tidak ditemukan.')
    if ((dudi.jumlah_siswa ?? 0) >= (dudi.kuota ?? 0)) return alert('Kuota penuh.')

   const { data: lamaran, error: errInsert } = await supabase
      .from('siswa_magang')
      .insert([
        {
          siswa_id: siswa.id,
          nama: siswa.nama,
          nis: siswa.nis,
          kelas: siswa.kelas,
          jurusan: siswa.jurusan,
          dudi_id: dudi.id,
          status: 'pending',
          periode_mulai: null,
          periode_selesai: null,
          nilai: null,
        },
      ]);

      console.log('Insert lamaran data:', lamaran);
      console.log('Insert lamaran error:', errInsert);


    if (errInsert) return alert('Gagal mengirim lamaran.')

    const { data: updateData, error: errUpdate } = await supabase
      .from('dudi')
      .update({ jumlah_siswa: (dudi.jumlah_siswa ?? 0) + 1 })
      .eq('id', dudi.id);

      console.log('Update DUDI data:', updateData);
      console.log('Update DUDI error:', errUpdate);


    // 🔹 langsung update state
    setSudahMelamar(true)
    alert('Lamaran berhasil dikirim!')
    router.push('/dashboard/magang/siswa')
  }

  // Filter search & status
  useEffect(() => {
    let hasil = [...dudiList]
    if (searchTerm.trim() !== '') {
      hasil = hasil.filter(
        (d) =>
          d.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
          d.alamat.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (d.penanggung_jawab ?? '').toLowerCase().includes(searchTerm.toLowerCase())
      )
    }
    if (filterStatus === 'tersedia') {
      hasil = hasil.filter((d) => (d.kuota ?? 0) > (d.jumlah_siswa ?? 0))
    } else if (filterStatus === 'penuh') {
      hasil = hasil.filter((d) => (d.kuota ?? 0) <= (d.jumlah_siswa ?? 0))
    }
    setFilteredList(hasil)
  }, [searchTerm, filterStatus, dudiList])

  return (
    <div className="p-5 md:p-8 text-gray-100">
      <h1 className="text-2xl md:text-3xl font-bold text-black ">Daftar DUDI Tersedia</h1>
      <p className="mb-6 text-sm text black">
        Pilih tempat magang yang sesuai dengan minatmu. Kamu hanya dapat melamar sekali.
      </p>

      {/* Search & Filter */}
      <div className="flex flex-col md:flex-row gap-3 mb-6">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={18} className="absolute left-3 top-2.5 text-gray-400" />
          <input
            type="text"
            placeholder="Cari nama, alamat, atau penanggung jawab..."
            className="bg-neutral-900 border border-neutral-800 rounded-lg pl-10 pr-3 py-2 w-full"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex items-center bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 w-fit">
          <Filter size={18} className="text-gray-400 mr-2" />
          <select
            className="bg-transparent text-gray-200 text-sm outline-none w-fit"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="semua">Semua</option>
            <option value="tersedia">Kuota Tersedia</option>
            <option value="penuh">Kuota Penuh</option>
          </select>
        </div>
      </div>

      {/* LIST */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-neutral-950 border border-neutral-800 rounded-2xl p-5 animate-pulse"></div>
          ))}
        </div>
      ) : filteredList.length === 0 ? (
        <div className="text-gray-400 italic">Tidak ada DUDI ditemukan.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredList.map((dudi) => (
            <motion.div
              key={dudi.id}
              whileHover={{ scale: 1.02 }}
              className="bg-neutral-950 border border-neutral-800 rounded-2xl p-5 shadow-md flex flex-col"
            >
              <div>
                <h2 className="text-xl font-bold flex items-center gap-2 mb-2">
                  <Building2 size={20} className="text-blue-500" /> {dudi.nama}
                </h2>
                <p className="text-sm text-gray-400 flex items-center gap-1">
                  <User size={14} /> {dudi.penanggung_jawab || '-'}
                </p>
                <p className="text-sm text-gray-400 flex items-center gap-1 mb-2">
                  <Phone size={14} /> {dudi.telepon || '-'}
                </p>
                <p className="text-sm text-gray-400 line-clamp-4">
                  {dudi.deskripsi || 'Perusahaan ini menyediakan kesempatan magang untuk siswa.'}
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
                      : 'bg-blue-600 hover:bg-blue-700'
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

      {/* Pagination */}
      <div className="flex justify-center items-center gap-2 mt-6">
        <button
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
          className="px-3 py-1 bg-neutral-800 rounded disabled:opacity-50"
        >
          Prev
        </button>
        <span className="text-sm text-black">
          Page {page} / {totalPages}
        </span>
        <button
          disabled={page === totalPages}
          onClick={() => setPage(page + 1)}
          className="px-3 py-1 bg-neutral-800 rounded disabled:opacity-50"
        >
          Next
        </button>
      </div>

      {/* Modal Detail */}
      {selectedDudi && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-neutral-950 border border-neutral-800 rounded-2xl p-6 w-[90%] max-w-[400px]"
          >
            <h2 className="text-xl font-bold mb-3">{selectedDudi.nama}</h2>

            <p className="text-gray-400 text-sm leading-relaxed mb-4">
              {selectedDudi.deskripsi || 'Perusahaan ini menyediakan kesempatan magang bagi siswa.'}
            </p>

            <p className="text-gray-400 text-sm mb-3">
              <strong>Alamat:</strong> {selectedDudi.alamat || '-'}
            </p>

            <p className="text-gray-400 text-sm mb-4">
              <strong>Kuota:</strong> {selectedDudi.jumlah_siswa ?? 0} / {selectedDudi.kuota ?? 0}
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
