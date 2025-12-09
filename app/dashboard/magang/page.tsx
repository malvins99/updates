'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import TambahSiswaForm from './TambahSiswaForm'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { Card } from '@/components/ui/card'
import {
  Users,
  GraduationCap,
  ClipboardList,
  Building2,
  Plus,
  Pencil,
  Trash2,
  BookAIcon,
  Upload,
  Download
} from 'lucide-react'
import { motion } from 'framer-motion'

interface Dudi {
  id: string
  nama: string
  telepon?: string
  email?: string
  penanggung_jawab?: string
  alamat?: string
}

interface SiswaMagang {
  id: string
  siswa_id: string
  nama: string
  kelas: string
  telepon: string
  alamat: string
  nis: string
  jurusan: string
  email: string
  dudi_id: string | null
  periode_mulai: string
  periode_selesai: string
  status: string
  nilai: string
  dudi?: Dudi | null
}

export default function MagangPage() {
  const [role, setRole] = useState('guru')
  const [siswaMagang, setSiswaMagang] = useState<SiswaMagang[]>([])
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [summaryData, setSummaryData] = useState<any[]>([])
  const [editMode, setEditMode] = useState(false)
  const [selectedSiswa, setSelectedSiswa] = useState<SiswaMagang | null>(null)

  const [page, setPage] = useState(1)
  const perPage = 8

  const totalPages = Math.ceil(siswaMagang.length / perPage)
  const paginatedData = siswaMagang.slice((page - 1) * perPage, page * perPage)

  const fetchSiswaMagang = async () => {
    setLoading(true)
    console.log('Memulai fetch siswa magang...')

    const { data, error } = await supabase
      .from('siswa_magang')
      .select(`
        id,
        siswa_id,
        siswa:siswa_id (nama),
        kelas,
        telepon,
        alamat,
        nis,
        jurusan,
        email,
        periode_mulai,
        periode_selesai,
        status,
        nilai,
        dudi_id,
        dudi:dudi_id (
          id,
          nama,
          telepon,
          email,
          penanggung_jawab,
          alamat
        )
      `)
      .order('id', { ascending: true })

    console.log('Raw fetch data:', data, 'Error:', error)

    if (!error) {
      const formattedData: SiswaMagang[] = (data ?? []).map((item: any) => ({
        ...item,
        nama: item.siswa?.nama || '-', // fallback jika siswa null
        dudi: item.dudi || { nama: '-', alamat: '-' } // fallback jika dudi null
      }))

      console.log('Formatted data:', formattedData)

      setSiswaMagang(formattedData)
      updateSummary(formattedData)
    } else {
      setSiswaMagang([])
      updateSummary([])
    }

    setLoading(false)
    console.log('Loading selesai, siswaMagang state:', siswaMagang)
  }

  const updateSummary = (data: SiswaMagang[]) => {
    const total = data.length
    const aktif = data.filter(s => s.status?.toLowerCase() === 'aktif').length
    const selesai = data.filter(s => s.status?.toLowerCase() === 'selesai').length
    const pending = data.filter(s => s.status?.toLowerCase() === 'pending').length

    console.log('Summary counts -> Total:', total, 'Aktif:', aktif, 'Selesai:', selesai, 'Pending:', pending)

    setSummaryData([
      { label: 'Total Siswa', desc: 'Jumlah yang terdaftar', value: total, icon: BookAIcon, color: 'bg-blue-600' },
      { label: 'Aktif', desc: 'Masih magang', value: aktif, icon: ClipboardList, color: 'bg-green-600' },
      { label: 'Selesai', desc: 'Sudah selesai', value: selesai, icon: GraduationCap, color: 'bg-purple-600' },
      { label: 'Pending', desc: 'Belum ditempatkan', value: pending, icon: Building2, color: 'bg-yellow-600' }
    ])
  }

  useEffect(() => {
    setRole(localStorage.getItem('userRole') || 'guru')
    fetchSiswaMagang()
  }, [])

  const handleSubmit = async (formData: any) => {
    if (editMode && selectedSiswa) {
      await supabase.from('siswa_magang').update(formData).eq('id', selectedSiswa.id)
    } else {
      await supabase.from('siswa_magang').insert([formData])
    }

    fetchSiswaMagang()
    setShowForm(false)
    setEditMode(false)
    setSelectedSiswa(null)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Yakin ingin menghapus?')) return
    await supabase.from('siswa_magang').delete().eq('id', id)
    fetchSiswaMagang()
  }

  const handleDownloadPDF = () => {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  })

  doc.setFontSize(18)
  doc.text('Daftar Siswa Magang', 14, 15)

  autoTable(doc, {
    startY: 25,
    head: [['No', 'Nama', 'NIS', 'Kelas', 'Jurusan', 'DUDI', 'Periode', 'Status', 'Nilai']],
    body: siswaMagang.map((s, i) => [
      i + 1,
      s.nama,
      s.nis,
      s.kelas,
      s.jurusan,
      s.dudi?.nama || '-',
      `${s.periode_mulai} s/d ${s.periode_selesai}`,
      s.status,
      s.nilai ?? '-',
    ]),

    styles: {
      fontSize: 10,
      cellPadding: 4,
    },

    headStyles: {
      fillColor: [52, 152, 219],
      textColor: 255,
      fontSize: 11,
      fontStyle: 'bold',
    },

    alternateRowStyles: {
      fillColor: [240, 240, 240],
    },

    theme: 'striped'
  })

  doc.save('siswa_magang.pdf')
}


  if (role !== 'guru') return <p className="text-center mt-20 text-gray-400">Hanya guru yang dapat mengakses</p>

  return (
    <div className="p-6 pb-28 text-gray-100">

      <h1 className="text-3xl font-bold mb-1 text-black ">Daftar Siswa Magang</h1>
      <p className="text-sm mb-8 text-black ">Kelola data siswa yang sedang magang</p>

      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10 text-white">
        {loading
          ? [...Array(4)].map((_, i) => (
              <Card key={i} className="bg-neutral-950 border border-neutral-800 p-4 rounded-2xl animate-pulse">
                <div className="h-5 bg-neutral-800 rounded w-24 mb-2"></div>
                <div className="h-3 bg-neutral-800 rounded w-32"></div>
                <div className="h-7 bg-neutral-800 rounded w-16 mt-4"></div>
              </Card>
            ))
          : summaryData.map((item, i) => (
              <Card key={i} className="bg-neutral-950 border border-neutral-800 p-4 rounded-2xl">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-lg font-semibold text-white">{item.label}</p>
                    <p className="text-sm text-neutral-400">{item.desc}</p>
                  </div>
                  <div className={`p-2 rounded-full ${item.color}`}>
                    <item.icon className="text-white" size={20} />
                  </div>
                </div>
                <p className="mt-3 text-3xl font-bold text-white">{item.value}</p>
              </Card>
            ))}
      </div>

      {!showForm && (
        <div className="hidden md:flex justify-start gap-4 mb-6">
          <button onClick={() => { setShowForm(true); setEditMode(false); }} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-md">
            <Plus size={18} /> Tambah Siswa
          </button>
          <button onClick={handleDownloadPDF} className="flex items-center gap-2 bg-green-600 hover:bg-green-700 px-4 py-2 rounded-md">
            <Download size={18} /> PDF
          </button>
        </div>
      )}

      {!showForm && (
        <div className="md:hidden fixed bottom-24 right-5 flex gap-3">
          <button onClick={handleDownloadPDF} className="bg-green-600 hover:bg-green-700 text-white p-4 rounded-full shadow-xl">
            <Download size={22} />
          </button>
          <button onClick={() => { setShowForm(true); setEditMode(false); }} className="bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-full shadow-xl">
            <Plus size={26} />
          </button>
        </div>
      )}

      {showForm ? (
        <TambahSiswaForm
          onCancel={() => { setShowForm(false); setEditMode(false); setSelectedSiswa(null) }}
          onSubmit={handleSubmit}
          defaultData={editMode ? selectedSiswa : null}
        />
      ) : (
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>

          <div className="overflow-x-auto rounded-2xl border border-neutral-800 bg-neutral-950">
            <table className="w-full text-sm">
              <thead className="text-gray-400 bg-neutral-950">
                <tr>
                  <th className="p-3">Nama</th>
                  <th className="p-3">NIS</th>
                  <th className="p-3">Kelas</th>
                  <th className="p-3">Jurusan</th>
                  <th className="p-3">DUDI</th>
                  <th className="p-3">Periode</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Nilai</th>
                  <th className="p-3 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {loading
                  ? [...Array(8)].map((_, i) => (
                      <tr key={i} className="border-b border-neutral-800 animate-pulse">
                        {[...Array(9)].map((__, idx) => (
                          <td key={idx} className="p-3">
                            <div className="h-4 bg-neutral-800 w-20 rounded"></div>
                          </td>
                        ))}
                      </tr>
                    ))
                  : paginatedData.map(s => (
                      <tr key={s.id} className="border-b border-neutral-800 hover:bg-neutral-800/40">
                        <td className="p-3">{s.nama}</td>
                        <td className="p-3">{s.nis}</td>
                        <td className="p-3">{s.kelas}</td>
                        <td className="p-3">{s.jurusan}</td>
                        <td className="p-3">{s.dudi?.nama || '-'}</td>
                        <td className="p-3">{s.periode_mulai} - {s.periode_selesai}</td>
                        <td className="p-3 capitalize">{s.status}</td>
                        <td className="p-3">{s.nilai ?? '-'}</td>
                        <td className="p-3 flex gap-3 justify-center">
                          <button onClick={() => { setEditMode(true); setSelectedSiswa(s); setShowForm(true) }} className="text-yellow-400">
                            <Pencil size={14} /> Edit
                          </button>
                          <button onClick={() => handleDelete(s.id)} className="text-red-500">
                            <Trash2 size={14} /> Hapus
                          </button>
                        </td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>

          {!loading && (
            <div className="flex justify-center mt-6 gap-4">
              <button
                disabled={page === 1}
                onClick={() => setPage(p => p - 1)}
                className={`px-4 py-2 rounded-md border ${page === 1 ? 'opacity-30' : 'hover:bg-neutral-800'}`}
              >
                Prev
              </button>

              <span className="text-black ">{page} / {totalPages}</span>

              <button
                disabled={page === totalPages}
                onClick={() => setPage(p => p + 1)}
                className={`px-4 py-2 rounded-md border ${page === totalPages ? 'opacity-30' : 'hover:bg-neutral-800'}`}
              >
                Next
              </button>
            </div>
          )}

        </motion.div>
      )}
    </div>
  )
}
