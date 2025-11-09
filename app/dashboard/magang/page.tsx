'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import TambahSiswaForm from './TambahSiswaForm'
import jsPDF from 'jspdf'
import { Card } from '@/components/ui/card'
import {
  Users,
  GraduationCap,
  ClipboardList,
  Building2,
  Plus,
  Pencil,
  Trash2,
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
  tanggal?: string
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

  const fetchSiswaMagang = async () => {
    setLoading(true)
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

    if (error) {
      console.error('Error fetchSiswaMagang:', error.message || error)
      setLoading(false)
      return
    }

    const formattedData: SiswaMagang[] = (data ?? []).map((item: any) => ({
      ...item,
      nama: item.siswa?.nama || '-',
      dudi: item.dudi || null,
    }))

    setSiswaMagang(formattedData)
    setLoading(false)
    updateSummary(formattedData)
  }

  const updateSummary = (data: SiswaMagang[]) => {
    const total = data.length
    const aktif = data.filter((s) => s.status?.toLowerCase() === 'aktif').length
    const selesai = data.filter((s) => s.status?.toLowerCase() === 'selesai').length
    const pending = data.filter((s) => s.status?.toLowerCase() === 'pending').length

    setSummaryData([
      { label: 'Total Siswa', value: total, icon: Users, color: 'bg-blue-600' },
      { label: 'Aktif', value: aktif, icon: ClipboardList, color: 'bg-green-600' },
      { label: 'Selesai', value: selesai, icon: GraduationCap, color: 'bg-purple-600' },
      { label: 'Pending', value: pending, icon: Building2, color: 'bg-yellow-600' },
    ])
  }

  useEffect(() => {
    const storedRole = localStorage.getItem('userRole') || 'guru'
    setRole(storedRole)
    fetchSiswaMagang()
  }, [])

  const handleSubmit = async (formData: any) => {
    if (editMode && selectedSiswa) {
      const { error } = await supabase
        .from('siswa_magang')
        .update(formData)
        .eq('id', selectedSiswa.id)
      if (error) console.error('Error update:', error.message || error)
    } else {
      const { error } = await supabase.from('siswa_magang').insert([formData])
      if (error) console.error('Error insert:', error.message || error)
    }
    await fetchSiswaMagang()
    setShowForm(false)
    setEditMode(false)
    setSelectedSiswa(null)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Yakin ingin menghapus data ini?')) return
    const { error } = await supabase.from('siswa_magang').delete().eq('id', id)
    if (error) console.error('Error delete:', error.message || error)
    else fetchSiswaMagang()
  }

  const handleEdit = (siswa: SiswaMagang) => {
    setSelectedSiswa(siswa)
    setEditMode(true)
    setShowForm(true)
  }

  const handleDownloadPDF = () => {
    const doc = new jsPDF()
    doc.text('Daftar Siswa Magang', 10, 10)
    siswaMagang.forEach((s, i) => {
      doc.text(
        `${i + 1}. ${s.nama} - ${s.kelas || ''} ${s.jurusan || ''} - ${s.dudi?.nama || '-'}`,
        10,
        20 + i * 10
      )
    })
    doc.save('siswa_magang.pdf')
  }

  if (role !== 'guru') {
    return (
      <div className="text-center mt-20 text-gray-200">
        Hanya guru yang dapat mengakses halaman ini.
      </div>
    )
  }

  return (
    <div className="p-6 text-gray-100">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-1">Daftar Siswa Magang</h1>
        <p className="text-gray-400 text-sm">
          Kelola data siswa yang sedang melaksanakan magang industri
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {[...Array(4)].map((_, idx) => (
            <div
              key={idx}
              className="bg-neutral-950 border border-neutral-800 p-4 rounded-2xl animate-pulse"
            >
              <div className="flex items-center gap-3">
                <div className="p-3 bg-neutral-800 rounded-full w-10 h-10"></div>
                <div className="h-4 bg-neutral-800 rounded w-24"></div>
              </div>
              <div className="mt-4 h-6 bg-neutral-800 rounded w-20"></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {summaryData.map((item, idx) => (
            <Card
              key={idx}
              className="bg-neutral-950 border border-neutral-800 p-4 flex flex-col items-start rounded-2xl"
            >
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-full ${item.color}`}>
                  <item.icon size={24} className="text-white" />
                </div>
                <span className="font-semibold text-lg text-white">{item.label}</span>
              </div>
              <p className="mt-3 text-2xl font-bold text-white">{item.value}</p>
            </Card>
          ))}
        </div>
      )}

      <div className="">
        {showForm ? (
          <TambahSiswaForm
            onCancel={() => {
              setShowForm(false)
              setEditMode(false)
              setSelectedSiswa(null)
            }}
            onSubmit={handleSubmit}
            defaultData={editMode ? selectedSiswa : null}
          />
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="flex justify-end items-center mb-6 gap-4">
              <button
                onClick={() => {
                  setShowForm(true)
                  setEditMode(false)
                  setSelectedSiswa(null)
                }}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 px-3 py-2 rounded-md text-sm font-medium"
              >
                <Plus size={16} /> Tambah Siswa
              </button>
              <button
                onClick={handleDownloadPDF}
                className="flex items-center gap-2 bg-green-600 hover:bg-green-700 px-3 py-2 rounded-md text-sm font-medium"
              >
                Download PDF
              </button>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-neutral-800 bg-neutral-950">
              <table className="w-full text-sm text-left">
                <thead className="bg-neutral-950 text-gray-300">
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
                    ? [...Array(6)].map((_, i) => (
                        <tr key={i} className="animate-pulse border-b border-neutral-800">
                          <td className="p-3"><div className="h-4 bg-neutral-800 rounded w-28"></div></td>
                          <td className="p-3"><div className="h-4 bg-neutral-800 rounded w-20"></div></td>
                          <td className="p-3"><div className="h-4 bg-neutral-800 rounded w-16"></div></td>
                          <td className="p-3"><div className="h-4 bg-neutral-800 rounded w-20"></div></td>
                          <td className="p-3"><div className="h-4 bg-neutral-800 rounded w-32"></div></td>
                          <td className="p-3"><div className="h-4 bg-neutral-800 rounded w-32"></div></td>
                          <td className="p-3"><div className="h-4 bg-neutral-800 rounded w-20"></div></td>
                          <td className="p-3"><div className="h-4 bg-neutral-800 rounded w-16"></div></td>
                          <td className="p-3 text-center"><div className="h-6 bg-neutral-800 rounded w-20 mx-auto"></div></td>
                        </tr>
                      ))
                    : siswaMagang.length > 0
                    ? siswaMagang.map((s) => (
                        <tr key={s.id} className="hover:bg-neutral-800/50 transition-colors border-b border-neutral-800">
                          <td className="p-3">{s.nama}</td>
                          <td className="p-3">{s.nis}</td>
                          <td className="p-3">{s.kelas}</td>
                          <td className="p-3">{s.jurusan}</td>
                          <td className="p-3">{s.dudi?.nama || '-'}</td>
                          <td className="p-3">{s.periode_mulai} s/d {s.periode_selesai}</td>
                          <td className="p-3 capitalize">{s.status}</td>
                          <td className="p-3">{s.nilai ?? '-'}</td>
                          <td className="p-3 flex gap-3 justify-center">
                            <button
                              onClick={() => handleEdit(s)}
                              className="text-yellow-400 hover:text-yellow-300 flex items-center gap-1 text-sm"
                            >
                              <Pencil size={14} /> Edit
                            </button>
                            <button
                              onClick={() => handleDelete(s.id)}
                              className="text-red-500 hover:text-red-400 flex items-center gap-1 text-sm"
                            >
                              <Trash2 size={14} /> Hapus
                            </button>
                          </td>
                        </tr>
                      ))
                    : (
                      <tr>
                        <td colSpan={9} className="text-center py-6 text-gray-500 italic">
                          Tidak ada data siswa magang
                        </td>
                      </tr>
                    )}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}
