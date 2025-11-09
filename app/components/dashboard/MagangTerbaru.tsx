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
    <Card className="bg-neutral-950 border border-neutral-800">
      <CardContent className="p-5">
        <p className="text-lg font-semibold mb-4 text-neutral-200">Data Magang</p>

        {magangData.length === 0 ? (
          <p className="text-gray-500 text-sm">Belum ada data magang.</p>
        ) : (
          magangData.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between p-3 border-b border-neutral-800 last:border-none"
            >
              <div className="flex items-center gap-3">
                <div className="bg-blue-600 w-10 h-10 rounded-full flex items-center justify-center">
                  <GraduationCap className="text-white" size={20} />
                </div>

                <div>
                  <p className="font-semibold text-neutral-200">
                    {item.user?.email ?? 'Siswa tidak ditemukan'}
                  </p>
                  <p className="text-sm text-gray-400">
                    {item.dudi?.nama ?? 'DUDI tidak ditemukan'}
                  </p>
                </div>
              </div>

              <span
                className={`text-xs px-2 py-1 rounded text-white capitalize ${
                  item.status === 'aktif'
                    ? 'bg-green-700'
                    : item.status === 'selesai'
                    ? 'bg-blue-700'
                    : 'bg-gray-700'
                }`}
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
