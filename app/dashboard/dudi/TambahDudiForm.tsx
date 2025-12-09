'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import { supabase } from '@/lib/supabaseClient'

const MapComponent = dynamic(() => import('./MapComponent'), { ssr: false })

type DudiFormData = {
  nama: string
  telepon: string
  email: string
  penanggung_jawab: string
  kuota: string | number
  jumlah_siswa?: number
  alamat: string
  latitude: number | null
  longitude: number | null
  user_id?: string | null
}

export default function TambahDudiForm({ onCancel, onSubmit, defaultData }: any) {
  const [userId, setUserId] = useState<string | null>(null)

  // Ambil user login
  useEffect(() => {
    const fetchUser = async () => {
      const { data } = await supabase.auth.getUser()
      setUserId(data.user?.id ?? null)
    }
    fetchUser()
  }, [])

  const [formData, setFormData] = useState<DudiFormData>({
    nama: '',
    telepon: '',
    email: '',
    penanggung_jawab: '',
    kuota: '',
    jumlah_siswa: 0,
    alamat: '',
    latitude: null,
    longitude: null,
    user_id: null,
  })

  const [loadingAddr, setLoadingAddr] = useState(false)

  useEffect(() => {
    if (defaultData) {
      setFormData((prev) => ({
        ...prev,
        ...defaultData,
        kuota: defaultData?.kuota ?? prev.kuota,
        jumlah_siswa: defaultData?.jumlah_siswa ?? prev.jumlah_siswa ?? 0,
        user_id: defaultData?.user_id ?? prev.user_id,
      }))
    } else if (userId) {
      setFormData((prev) => ({ ...prev, user_id: userId }))
    }
  }, [defaultData, userId])

  useEffect(() => {
    if (!defaultData && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        if (pos?.coords) {
          setFormData((prev) => ({
            ...prev,
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          }))
        }
      })
    }
  }, [defaultData])

  const handleSubmit = async (e: any) => {
    e.preventDefault()

    const submitData: any = {
      ...formData,
      kuota:
        formData.kuota !== '' && formData.kuota != null
          ? parseInt(formData.kuota.toString())
          : 0,
      jumlah_siswa: formData.jumlah_siswa ?? 0,
      user_id: userId ?? formData.user_id ?? null,
    }

    if (submitData.latitude === '') submitData.latitude = null
    if (submitData.longitude === '') submitData.longitude = null

    try {
      // Submit form asli
      await onSubmit(submitData)
      console.log('DUDI submitted:', submitData)

      // Ambil semua siswa dengan user_id valid
      const { data: siswaData, error: siswaError } = await supabase
        .from('siswa')
        .select('user_id')
        .eq('role', 'siswa')

      if (siswaError) {
        console.error('Error fetch siswa:', siswaError)
        return
      }

      console.log('Siswa fetched:', siswaData)

      if (siswaData && siswaData.length > 0) {
        const notifikasiInsert = siswaData
          .filter((s: any) => s.user_id) // pastikan user_id valid
          .map((s: any) => ({
            user_id: s.user_id,
            title: 'DUDI Baru',
            body: `DUDI ${submitData.nama} telah ditambahkan.`,
            url: '/dashboard/dudi/siswa',
            created_at: new Date().toISOString(),
          }))

        const { error: notifError } = await supabase
          .from('notifikasi')
          .insert(notifikasiInsert)

        if (notifError) console.log('Error insert notifikasi:', notifError)
        else console.log('Notifikasi berhasil dikirim ke siswa')
      }
    } catch (err) {
      console.log('Error submit DUDI:', err)
    }
  }

  return (
    <div className="bg-neutral-900 p-5 rounded-xl border border-neutral-800">
      <h2 className="text-xl font-bold mb-4 text-white">
        {defaultData ? 'Edit DUDI' : 'Tambah DUDI'}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="text"
          placeholder="Nama Perusahaan"
          className="w-full px-3 py-2 rounded bg-neutral-800 text-white"
          value={formData.nama}
          onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            type="text"
            placeholder="Telepon"
            className="px-3 py-2 rounded bg-neutral-800 text-white"
            value={formData.telepon}
            onChange={(e) => setFormData({ ...formData, telepon: e.target.value })}
          />

          <input
            type="email"
            placeholder="Email"
            className="px-3 py-2 rounded bg-neutral-800 text-white"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          />
        </div>

        <input
          type="text"
          placeholder="Penanggung Jawab"
          className="w-full px-3 py-2 rounded bg-neutral-800 text-white"
          value={formData.penanggung_jawab}
          onChange={(e) =>
            setFormData({ ...formData, penanggung_jawab: e.target.value })
          }
        />

        <input
          type="number"
          placeholder="Kuota Siswa"
          className="w-full px-3 py-2 rounded bg-neutral-800 text-white"
          value={formData.kuota as any}
          onChange={(e) => setFormData({ ...formData, kuota: e.target.value })}
        />

        <div className="h-[300px] rounded overflow-hidden border border-neutral-700">
          {formData.latitude && formData.longitude ? (
            <MapComponent
              key={`${formData.latitude}-${formData.longitude}`}
              latitude={formData.latitude}
              longitude={formData.longitude}
              setFormData={setFormData}
              formData={formData}
              setLoadingAddr={setLoadingAddr}
            />
          ) : (
            <p className="text-center text-gray-400 p-5">Mencari lokasi Anda...</p>
          )}
        </div>

        <input
          type="text"
          readOnly
          placeholder="Alamat terisi otomatis..."
          className="w-full px-3 py-2 rounded bg-neutral-800 text-gray-400"
          value={loadingAddr ? 'Mencari alamat...' : formData.alamat}
        />

        <div className="flex gap-2 mt-4">
          <button
            type="submit"
            className="flex-1 bg-blue-600 hover:bg-blue-700 py-2 rounded text-white"
          >
            Simpan
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 bg-gray-700 hover:bg-gray-600 py-2 rounded text-white"
          >
            Batal
          </button>
        </div>
      </form>
    </div>
  )
}
