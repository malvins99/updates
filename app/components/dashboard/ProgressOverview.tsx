'use client'
import { supabase } from '@/lib/supabaseClient'
import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'

export default function ProgressOverview() {
  const [aktif, setAktif] = useState(0)
  const [logbook, setLogbook] = useState(0)

  useEffect(() => {
    const fetchData = async () => {
      // 🔹 Ambil total siswa magang aktif
      const { count: siswaAktif } = await supabase
        .from('siswa_magang')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'aktif')

      // 🔹 Ambil total semua logbook dari semua siswa
      const { count: totalLogbook } = await supabase
        .from('logbook')
        .select('*', { count: 'exact', head: true })

      setAktif(siswaAktif || 0)
      setLogbook(totalLogbook || 0)
    }

    fetchData()
  }, [])

  return (
    <Card className="bg-neutral-950 border border-neutral-800 h-fit">
      <CardContent className="p-5">
        <p className="text-lg font-semibold text-neutral-200 mb-3">Progress Overview</p>

        {/* 🔵 Siswa Aktif Magang */}
        <div>
          <div className="flex justify-between">
            <p className="text-sm text-gray-400">Siswa Aktif Magang</p>
            <p className="text-sm text-neutral-300">{aktif}</p>
          </div>
          <div className="w-full h-2 bg-neutral-800 rounded mt-1">
            <div
              className="h-full bg-blue-600 rounded"
              style={{ width: `${aktif}%` }}
            ></div>
          </div>
        </div>

        {/* 🟢 Semua Logbook */}
        <div className="mt-4">
          <div className="flex justify-between">
            <p className="text-sm text-gray-400">Semua Logbook</p>
            <p className="text-sm text-neutral-300">{logbook}</p>
          </div>
          <div className="w-full h-2 bg-neutral-800 rounded mt-1">
            <div
              className="h-full bg-green-600 rounded"
              style={{ width: `${logbook}%` }}
            ></div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
