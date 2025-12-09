'use client'
import { supabase } from '@/lib/supabaseClient'
import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'

export default function ProgressOverview() {
  const [aktif, setAktif] = useState(0)
  const [logbook, setLogbook] = useState(0)

  useEffect(() => {
    const fetchData = async () => {
      const { count: siswaAktif } = await supabase
        .from('siswa_magang')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'aktif')

      const { count: totalLogbook } = await supabase
        .from('logbook')
        .select('*', { count: 'exact', head: true })

      setAktif(siswaAktif || 0)
      setLogbook(totalLogbook || 0)
    }

    fetchData()
  }, [])

  return (
    <Card
      className="
        bg-gradient-to-br from-neutral-100 via-white to-neutral-200
        border border-neutral-300/60
        shadow-[0_0_20px_rgba(0,0,0,0.08)]
        rounded-2xl
        h-fit
      "
    >
      <CardContent className="p-6">

        {/* 🔥 Judul Gradasi Merah → Oyen → Putih Soft */}
        <p
          className="
            text-lg font-extrabold tracking-wide mb-4
            bg-gradient-to-r from-red-400/80 via-orange-300/80 to-white
            bg-clip-text text-transparent
          "
        >
          Progress Overview
        </p>

        {/* ============================= */}
        {/*     Siswa Aktif Magang        */}
        {/* ============================= */}
        <div className="mb-5">
          <div className="flex justify-between">
            <p className="text-sm text-neutral-700">Siswa Aktif Magang</p>
            <p className="text-sm text-neutral-900 font-semibold">{aktif}</p>
          </div>

          {/* progress bar */}
          <div className="w-full h-2 bg-neutral-300/40 rounded mt-1 overflow-hidden">
            <div
              className="
                h-full rounded
                bg-gradient-to-r from-red-300/80 via-orange-300/80 to-white
                shadow-sm
              "
              style={{ width: `${aktif}%` }}
            ></div>
          </div>
        </div>

        {/* ============================= */}
        {/*         Semua Logbook         */}
        {/* ============================= */}
        <div>
          <div className="flex justify-between">
            <p className="text-sm text-neutral-700">Semua Logbook</p>
            <p className="text-sm text-neutral-900 font-semibold">{logbook}</p>
          </div>

          {/* progress bar */}
          <div className="w-full h-2 bg-neutral-300/40 rounded mt-1 overflow-hidden">
            <div
              className="
                h-full rounded
                bg-gradient-to-r from-red-300/80 via-orange-300/80 to-white
                shadow-sm
              "
              style={{ width: `${logbook}%` }}
            ></div>
          </div>
        </div>

      </CardContent>
    </Card>
  )
}
