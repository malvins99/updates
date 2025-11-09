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
    <Card className="bg-neutral-950 border border-neutral-800 h-fit">
      <CardContent className="p-5">
        <p className="text-lg font-semibold text-neutral-200 mb-4">DUDI Aktif</p>

        {data.length === 0 && (
          <p className="text-gray-500 text-sm">Belum ada data.</p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.map((item, idx) => (
            <div
              key={idx}
              className="bg-neutral-900 border border-neutral-800 p-4 rounded-xl hover:border-blue-600 transition"
            >
              <p className="font-semibold text-neutral-200 text-base">{item.nama}</p>
              <p className="text-sm text-gray-400">{item.alamat}</p>
              <p className="text-sm text-gray-400">{item.telepon}</p>

              <span className="text-xs px-2 py-1 bg-blue-700/80 text-white rounded mt-3 inline-block">
                {item.siswa_magang?.[0]?.count || 0} Siswa Terdaftar
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
