'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { Clock, Loader2 } from 'lucide-react'

interface Logbook {
  id: string
  user_nama: string
  tanggal: string
  kegiatan: string
  status: string
  catatan_guru?: string | null
}

export default function LogbookTerbaru() {
  const [logbooks, setLogbooks] = useState<Logbook[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchLogbookTerbaru = async () => {
      setLoading(true)
      const { data, error } = await supabase
        .from('logbook')
        .select('id, user_nama, tanggal, kegiatan, status, catatan_guru')
        .order('tanggal', { ascending: false })
        .limit(5)

      if (error) console.error('Gagal memuat logbook terbaru:', error)
      else setLogbooks(data ?? [])
      setLoading(false)
    }

    fetchLogbookTerbaru()
  }, [])

  return (
    <div className="border border-neutral-800 bg-neutral-950 rounded-xl p-5 text-gray-200">
      <h2 className="text-lg font-semibold mb-4">Logbook Terbaru</h2>

      {loading ? (
        <div className="flex justify-center py-6 text-gray-400">
          <Loader2 className="animate-spin mr-2" size={18} /> Memuat data...
        </div>
      ) : logbooks.length === 0 ? (
        <div className="text-gray-500 text-sm italic">
          Belum ada logbook yang diunggah.
        </div>
      ) : (
        <div className="space-y-3">
          {logbooks.map((l) => (
            <div
              key={l.id}
              className="bg-neutral-900 rounded-lg px-4 py-3 border border-neutral-800"
            >
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm font-medium text-white">{l.user_nama}</p>
                <span
                  className={`text-xs px-2 py-1 rounded font-medium ${
                    l.status?.toLowerCase().includes('setuju')
                      ? 'bg-green-600/30 text-green-400'
                      : l.status?.toLowerCase().includes('tolak')
                      ? 'bg-red-600/30 text-red-400'
                      : 'bg-yellow-600/30 text-yellow-400'
                  }`}
                >
                  {l.status || 'Belum Diverifikasi'}
                </span>
              </div>

              <div className="flex items-center text-xs text-gray-400 mb-2">
                <Clock size={12} className="mr-1" /> {l.tanggal}
              </div>

              <p className="text-xs text-gray-300 mb-1">
                <span className="font-semibold text-gray-400">Kegiatan:</span>{' '}
                {l.kegiatan || '-'}
              </p>

              <p className="text-xs text-gray-400 italic">
                {l.catatan_guru
                  ? `Catatan Guru: ${l.catatan_guru}`
                  : 'Belum ada catatan dari guru.'}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
