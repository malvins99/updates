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
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const fetchDudi = async () => {
    try {
      setLoading(true)

      const { count: totalCount } = await supabase
        .from('dudi')
        .select('id', { count: 'exact', head: true })
        .ilike('nama', `%${searchTerm}%`)

      const total = totalCount || 0
      setTotalPages(Math.ceil(total / limit))

      // pastikan "kuota" diseleksi
      const { data: dudiDataRaw, error: dudiError } = await supabase
        .from('dudi')
        .select('id, nama, alamat, telepon, email, penanggung_jawab, jumlah_siswa, kuota')
        .ilike('nama', `%${searchTerm}%`)
        .order('id', { ascending: true })
        .range((page - 1) * limit, page * limit - 1)

      if (dudiError) throw dudiError
      const dudiData = dudiDataRaw || []

      const { data: siswaDataRaw } = await supabase.from('siswa_magang').select('dudi_id')
      const siswaData = siswaDataRaw || []

      const countsMap = siswaData.reduce((acc: Record<string, number>, row: any) => {
        const key = row?.dudi_id == null ? 'null' : String(row.dudi_id)
        acc[key] = (acc[key] || 0) + 1
        return acc
      }, {})

      const mergedData = dudiData.map((d: any) => ({
        ...d,
        // override jumlah_siswa berdasarkan siswa_magang count
        jumlah_siswa: countsMap[String(d.id)] || 0,
        // pastikan kuota tetap dari DB (jangan timpa)
        kuota: d?.kuota ?? 0,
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

      await fetch('/api/send-notification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: 'DUDI Baru Ditambahkan',
          message: `Perusahaan ${newDudi.nama} kini menjadi mitra magang.`,
        }),
      })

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
      const { error } = await supabase.from('dudi').update(updatedDudi).eq('id', selectedDudi.id)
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

  const handleHapusDudi = async (id: string) => {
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
  }, [limit, searchTerm, page])

  const summaryData = [
    {
      label: 'Total DUDI',
      desc: 'Jumlah perusahaan terdaftar.',
      value: dudiList.length,
      icon: Building2,
      color: 'bg-blue-700',
    },
    {
      label: 'Total Siswa Magang',
      desc: 'Total siswa yang sedang magang.',
      value: dudiList.reduce((acc, d) => acc + (d.jumlah_siswa || 0), 0),
      icon: Users,
      color: 'bg-green-700',
    },
    {
      label: 'Rata-rata per DUDI',
      desc: 'Rerata siswa per perusahaan.',
      value:
        dudiList.length > 0
          ? (
              dudiList.reduce((acc, d) => acc + (d.jumlah_siswa || 0), 0) /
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
        <h1 className="text-3xl font-bold mb-1 text-black ">Manajemen DUDI</h1>
        <p className="text-sm text-black ">Kelola data perusahaan mitra magang siswa</p>
      </div>

      {/* Summary Skeleton */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
          {[...Array(3)].map((_, i) => (
            <Card
              key={i}
              className="bg-neutral-950 border border-neutral-800 p-4 rounded-2xl animate-pulse"
            >
              <div className="h-4 w-24 bg-neutral-800 rounded mb-2"></div>
              <div className="h-3 w-40 bg-neutral-800 rounded mb-4"></div>
              <div className="h-6 w-20 bg-neutral-700 rounded"></div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
          {summaryData.map((item, idx) => (
            <Card key={idx} className="bg-neutral-950 border border-neutral-800 p-4 rounded-2xl">
              <div className="flex justify-between items-center">
                <div>
                  <span className="font-semibold text-lg text-neutral-200">{item.label}</span>
                  <p className="text-xs text-gray-400 mt-1">{item.desc}</p>
                </div>
                <div className={`p-2 rounded-full ${item.color}`}>
                  <item.icon size={24} className="text-white" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-neutral-100">{item.value}</p>
            </Card>
          ))}
        </div>
      )}

      {/* MOBILE Skeleton Filter */}
      {loading && (
        <div className="flex flex-col gap-3 mb-4 md:hidden animate-pulse">
          <div className="h-10 bg-neutral-900 rounded-md"></div>
          <div className="h-10 bg-neutral-900 rounded-md"></div>
          <div className="h-10 bg-neutral-800 rounded-md"></div>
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

          {/* FILTERS */}
          <div className={`flex flex-col gap-3 mb-4 md:hidden ${loading ? 'hidden' : ''}`}>
            <input
              type="text"
              placeholder="Cari DUDI..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="p-2 rounded-md bg-neutral-900 border border-neutral-800 text-sm w-full"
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

          {!showForm && (
            <button
              onClick={() => {
                setShowForm(true)
                setEditMode(false)
                setSelectedDudi(null)
              }}
              className="md:hidden fixed bottom-24 right-5 bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-full shadow-xl"
            >
              <Plus size={26} />
            </button>
          )}

          <div className="hidden md:flex justify-between items-center mb-5">
            <div className="flex items-center gap-4">
              <input
                type="text"
                placeholder="Cari DUDI..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="p-2 rounded-md bg-neutral-900 border border-neutral-800 text-sm"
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

          <div className="overflow-x-auto overflow-y-auto max-h-[70vh] md:max-h-none border border-neutral-800 rounded-2xl bg-neutral-950 mt-5">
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
                      {[...Array(7)].map((_, j) => (
                        <td key={j} className="p-3">
                          <div className="h-4 bg-neutral-800 rounded w-full"></div>
                        </td>
                      ))}
                    </tr>
                  ))
                ) : dudiList.length > 0 ? (
                  dudiList.map((dudi) => (
                    <tr key={dudi.id} className="hover:bg-neutral-900/60 transition-colors">
                      <td className="p-3">{dudi.nama}</td>
                      <td className="p-3" title={dudi.alamat}>
                      {dudi.alamat.length > 30 ? dudi.alamat.substring(0, 30) + '...' : dudi.alamat}</td>
                      <td className="p-3">{dudi.telepon}</td>
                      <td className="p-3">{dudi.email}</td>
                      <td className="p-3">{dudi.penanggung_jawab}</td>
                      {/* FIX: tampil jumlah_siswa / kuota */}
                      <td className="p-3 text-center">{dudi.jumlah_siswa} / {dudi.kuota}</td>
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

          <div className="flex justify-center items-center gap-2 mt-6">
            <button
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
              className="px-3 py-1 bg-neutral-800 rounded disabled:opacity-50"
            >
              Prev
            </button>
            <span className="text-sm text-black ">Page {page} of {totalPages}</span>
            <button
              disabled={page === totalPages}
              onClick={() => setPage(page + 1)}
              className="px-3 py-1 bg-neutral-800  rounded disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  )
}
