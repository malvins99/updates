'use client'
import { supabase } from '@/lib/supabaseClient'
import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'

export default function DudiAktif() {
  const [data, setData] = useState<any[]>([])

  useEffect(() => {
    const fetchDudi = async () => {
      const { data, error } = await supabase
        .from('dudi')
        .select(`
          id,
          nama,
          alamat,
          telepon,
          siswa_magang:siswa_magang_dudi_id_fkey(count)
        `)

      if (error) console.log(error)
      setData(data || [])
    }

    fetchDudi()
  }, [])

  return (
    <Card
      className="
        bg-gradient-to-br from-neutral-100 via-white to-neutral-200
        rounded-2xl border border-neutral-300/50 shadow-[0_0_20px_rgba(0,0,0,0.05)]
      "
    >
      <CardContent className="p-6">

        {/* 🌟 Judul gradasi oyen soft */}
        <p
          className="
            text-xl font-extrabold tracking-wide mb-1
            bg-gradient-to-r from-orange-400/70 via-orange-200/70 to-neutral-700/60
            bg-clip-text text-transparent
          "
        >
          DUDI Aktif
        </p>

        {/* ✨ Subjudul */}
        <p className="text-sm text-neutral-600 mb-5">
          Daftar perusahaan mitra aktif yang menerima siswa magang.
        </p>

        {data.length === 0 && (
          <p className="text-neutral-500 text-sm italic">
            Belum ada data.
          </p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          {data.map((item, idx) => (
            <div
              key={idx}
              className="
                p-4 rounded-xl border border-neutral-300/50
                bg-gradient-to-br from-white via-neutral-100 to-neutral-200
                shadow-sm hover:shadow-md transition-all
              "
            >
              {/* Nama DUDI */}
              <p className="text-base font-semibold text-neutral-900">
                {item.nama}
              </p>

              {/* Detail teks dengan hitam soft */}
              <p className="text-sm text-neutral-700 mt-1">{item.alamat}</p>
              <p className="text-sm text-neutral-700">{item.telepon}</p>

              {/* Badge dengan highlight oyen soft */}
              <span
                className="
                  text-xs px-3 py-1 mt-3 inline-block rounded-full
                  bg-gradient-to-r from-orange-300/40 to-orange-200/40
                  border border-orange-300/60
                  text-neutral-800 font-medium shadow-sm
                "
              >
                {item.siswa_magang?.[0]?.count || 0} Siswa Terdaftar
              </span>
            </div>
          ))}

        </div>

      </CardContent>
    </Card>
  )
}
