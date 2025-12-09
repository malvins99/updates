'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { Card, CardContent } from '@/components/ui/card'
import { GraduationCap } from 'lucide-react'

export default function DashboardPage() {
  const [magangData, setMagangData] = useState<any[]>([])

  useEffect(() => {
    const fetchData = async () => {
      const { data, error } = await supabase
        .from('siswa_magang')
        .select(`
          id,
          status,
          periode_mulai,
          periode_selesai,
          user:siswa_id (
            id,
            email
          ),
          dudi:dudi_id (
            id,
            nama
          )
        `)
        .order('id', { ascending: false })

      if (error) {
        console.error('Error mengambil data:', error.message)
        return
      }

      setMagangData(data || [])
    }

    fetchData()
  }, [])

  return (
    <Card
      className="
        bg-gradient-to-br from-neutral-100 via-white to-neutral-200
        rounded-2xl border border-neutral-300/50
        shadow-[0_0_25px_rgba(0,0,0,0.08)]
      "
    >
      <CardContent className="p-6">

        {/* JUDUL – GRADIENT PUTIH ↔ OREN SOFT */}
        <p
          className="
            text-xl font-extrabold tracking-wide mb-1
            bg-gradient-to-r from-orange-400/80 via-orange-200/80 to-neutral-700/70
            bg-clip-text text-transparent
          "
        >
          Data Magang
        </p>

        <p className="text-sm text-neutral-600 mb-5">
          Daftar siswa magang pada perusahaan mitra.
        </p>

        {magangData.length === 0 ? (
          <p className="text-neutral-500 text-sm italic">
            Belum ada data magang.
          </p>
        ) : (
          magangData.map((item) => (
            <div
              key={item.id}
              className="
                p-4 rounded-xl mb-3
                border border-neutral-300/50

                /* Background putih soft */
                bg-gradient-to-br from-white via-neutral-100 to-neutral-200

                /* ⭐ Hover HASANA STYLE */
                shadow-sm hover:shadow-md
                hover:bg-white/60
                transition-all
              "
            >
              <div className="flex items-center gap-4">

                {/* ICON BULAT – OREN SOFT */}
                <div
                  className="
                    bg-gradient-to-br from-orange-300/60 to-orange-200/60
                    w-12 h-12 rounded-full flex items-center justify-center
                    border border-orange-300/70 shadow-sm
                  "
                >
                  <GraduationCap className="text-neutral-900" size={20} />
                </div>

                <div>
                  <p className="font-semibold text-neutral-900">
                    {item.user?.email ?? 'Siswa tidak ditemukan'}
                  </p>
                  <p className="text-sm text-neutral-700">
                    {item.dudi?.nama ?? 'DUDI tidak ditemukan'}
                  </p>
                </div>
              </div>

              {/* STATUS BADGE */}
              <span
                className={`
                  text-xs px-3 py-1 mt-3 inline-block rounded-full
                  font-medium shadow-sm border
                  ${
                    item.status === 'aktif'
                      ? 'bg-red-300/40 border-red-400 text-neutral-900'
                      : item.status === 'selesai'
                      ? 'bg-neutral-300/60 border-neutral-500 text-neutral-900'
                      : 'bg-neutral-200/60 border-neutral-400 text-neutral-700'
                  }
                `}
              >
                {item.status}
              </span>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  )
}
