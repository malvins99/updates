'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { Building2, Users, BarChart2, Plus, Pencil, Trash2 } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import TambahDudiForm from './TambahDudiForm'

export default function DudiPage() {
  const [dudiList, setDudiList] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [selectedDudi, setSelectedDudi] = useState<any>(null)
  const [limit, setLimit] = useState(10)
  const [searchTerm, setSearchTerm] = useState('')

  const fetchDudi = async () => {
    try {
      setLoading(true)

      // Ambil data DUDI termasuk kuota (jumlah_siswa)
      const { data: dudiDataRaw, error: dudiError } = await supabase
        .from('dudi')
        .select('id, nama, alamat, telepon, email, penanggung_jawab, jumlah_siswa')
        .ilike('nama', `%${searchTerm}%`)
        .limit(limit)
        .order('id', { ascending: true })

      if (dudiError) throw dudiError
      const dudiData = dudiDataRaw || []

      // Ambil jumlah siswa yang sudah terisi tiap DUDI
      const { data: siswaDataRaw } = await supabase
        .from('siswa_magang')
        .select('dudi_id')
      const siswaData = siswaDataRaw || []

      const countsMap = siswaData.reduce((acc: Record<string, number>, row: any) => {
        const key = row?.dudi_id == null ? 'null' : String(row.dudi_id)
        acc[key] = (acc[key] || 0) + 1
        return acc
      }, {})

      const mergedData = dudiData.map((d: any) => ({
        ...d,
        jumlah_siswa_terisi: countsMap[String(d.id)] || 0, // siswa sudah terisi
      }))

      setDudiList(mergedData)
    } catch (err) {
      console.error('fetchDudi error:', err)
      setDudiList([])
    } finally {
      setLoading(false)
    }
  }

  const handleTambahDudi = async (newDudi: any) => {
    try {
      setLoading(true)
      const { error } = await supabase.from('dudi').insert([newDudi])
      if (error) throw error
      await fetchDudi()
      setShowForm(false)
    } catch (err: any) {
      console.error('Gagal menambah DUDI:', err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleEditDudi = async (updatedDudi: any) => {
    try {
      setLoading(true)
      const { error } = await supabase
        .from('dudi')
        .update(updatedDudi)
        .eq('id', selectedDudi.id)
      if (error) throw error
      await fetchDudi()
      setShowForm(false)
      setEditMode(false)
      setSelectedDudi(null)
    } catch (err: any) {
      console.error('Gagal mengedit DUDI:', err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleHapusDudi = async (id: number) => {
    if (!confirm('Yakin ingin menghapus data ini?')) return
    try {
      setLoading(true)
      const { error } = await supabase.from('dudi').delete().eq('id', id)
      if (error) throw error
      await fetchDudi()
    } catch (err: any) {
      console.error('Gagal menghapus DUDI:', err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDudi()
  }, [limit, searchTerm])

  const summaryData = [
    {
      label: 'Total DUDI',
      value: dudiList.length,
      icon: Building2,
      color: 'bg-blue-700',
    },
    {
      label: 'Total Siswa Magang',
      value: dudiList.reduce((acc, d) => acc + (d.jumlah_siswa_terisi || 0), 0),
      icon: Users,
      color: 'bg-green-700',
    },
    {
      label: 'Rata-rata per DUDI',
      value:
        dudiList.length > 0
          ? (
              dudiList.reduce((acc, d) => acc + (d.jumlah_siswa_terisi || 0), 0) /
              dudiList.length
            ).toFixed(1)
          : 0,
      icon: BarChart2,
      color: 'bg-yellow-700',
    },
  ]

  return (
    <div className="p-6 sm:p-10 text-white">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-1">Manajemen DUDI</h1>
        <p className="text-gray-400 text-sm">Kelola data perusahaan mitra magang siswa</p>
      </div>

      {/* Summary */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
          {[...Array(3)].map((_, i) => (
            <Card
              key={i}
              className="bg-neutral-950 border border-neutral-800 p-4 rounded-2xl animate-pulse"
            >
              <div className="flex items-center gap-3">
                <div className="p-3 bg-neutral-800 rounded-full w-10 h-10"></div>
                <div className="h-4 bg-neutral-800 rounded w-24"></div>
              </div>
              <div className="mt-4 h-6 bg-neutral-800 rounded w-16"></div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
          {summaryData.map((item, idx) => (
            <Card key={idx} className="bg-neutral-950 border border-neutral-800 p-4 rounded-2xl">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-full ${item.color}`}>
                  <item.icon size={24} className="text-white" />
                </div>
                <span className="font-semibold text-lg text-neutral-200">{item.label}</span>
              </div>
              <p className="mt-3 text-2xl font-bold text-neutral-100">{item.value}</p>
            </Card>
          ))}
        </div>
      )}

      {showForm ? (
        <TambahDudiForm
          onCancel={() => {
            setShowForm(false)
            setEditMode(false)
            setSelectedDudi(null)
          }}
          onSubmit={editMode ? handleEditDudi : handleTambahDudi}
          defaultData={editMode ? selectedDudi : null}
        />
      ) : (
        <>
          {/* Filter & Tambah */}
          <div className="flex flex-col sm:flex-row justify-between mb-4 items-center gap-3">
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <input
                type="text"
                placeholder="Cari DUDI..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="p-2 rounded-md bg-neutral-900 border border-neutral-800 text-sm w-full sm:w-64"
              />
              <select
                value={limit}
                onChange={(e) => setLimit(Number(e.target.value))}
                className="p-2 rounded-md bg-neutral-900 border border-neutral-800 text-sm"
              >
                <option value="5">5 Tampilkan</option>
                <option value="10">10 Tampilkan</option>
                <option value="15">15 Tampilkan</option>
                <option value="20">20 Tampilkan</option>
              </select>
            </div>

            <Button
              onClick={() => {
                setShowForm(true)
                setEditMode(false)
                setSelectedDudi(null)
              }}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Plus size={16} /> Tambah DUDI
            </Button>
          </div>

          {/* Table */}
          <div className="overflow-x-auto border border-neutral-800 rounded-2xl bg-neutral-950">
            <table className="w-full text-sm">
              <thead className="bg-neutral-950 text-gray-300">
                <tr>
                  <th className="p-3">Perusahaan</th>
                  <th className="p-3">Alamat</th>
                  <th className="p-3">Telepon</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Penanggung Jawab</th>
                  <th className="p-3 text-center">Kuota</th>
                  <th className="p-3 text-center">Aksi</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  [...Array(5)].map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="p-3"><div className="h-4 bg-neutral-800 rounded w-32"></div></td>
                      <td className="p-3"><div className="h-4 bg-neutral-800 rounded w-40"></div></td>
                      <td className="p-3"><div className="h-4 bg-neutral-800 rounded w-24"></div></td>
                      <td className="p-3"><div className="h-4 bg-neutral-800 rounded w-36"></div></td>
                      <td className="p-3"><div className="h-4 bg-neutral-800 rounded w-28"></div></td>
                      <td className="p-3"><div className="h-4 bg-neutral-800 rounded w-24 mx-auto"></div></td>
                      <td className="p-3"><div className="h-6 bg-neutral-800 rounded w-20 mx-auto"></div></td>
                    </tr>
                  ))
                ) : dudiList.length > 0 ? (
                  dudiList.map((dudi) => (
                    <tr key={dudi.id} className="hover:bg-neutral-900/60 transition-colors">
                      <td className="p-3">{dudi.nama}</td>
                      <td className="p-3">{dudi.alamat}</td>
                      <td className="p-3">{dudi.telepon}</td>
                      <td className="p-3">{dudi.email}</td>
                      <td className="p-3">{dudi.penanggung_jawab}</td>
                      <td className="p-3 text-center">
                        {dudi.jumlah_siswa_terisi} / {dudi.jumlah_siswa}
                      </td>
                      <td className="p-3 flex gap-2 justify-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedDudi(dudi)
                            setEditMode(true)
                            setShowForm(true)
                          }}
                          className="text-yellow-400 hover:text-yellow-300"
                        >
                          <Pencil size={14} className="mr-1" /> Edit
                        </Button>

                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleHapusDudi(dudi.id)}
                          className="text-red-500 hover:text-red-400"
                        >
                          <Trash2 size={14} className="mr-1" /> Hapus
                        </Button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="text-center py-6 text-gray-500 italic">
                      Tidak ada data DUDI
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}
