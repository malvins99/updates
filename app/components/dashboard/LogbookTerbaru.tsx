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
    <div className="rounded-xl p-5 border border-neutral-300 bg-gradient-to-br from-neutral-200 via-neutral-100 to-white shadow-md">
      {/* JUDUL */}
      <h2 className="text-xl font-extrabold mb-4 bg-gradient-to-r from-red-400 via-red-300 to-cyan-300 bg-clip-text text-transparent tracking-wide">
        Logbook Terbaru
      </h2>

      {loading ? (
        <div className="flex justify-center py-6 text-gray-600">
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
              className="rounded-lg px-4 py-3 border border-neutral-300 bg-gradient-to-br from-white via-neutral-100 to-neutral-200 shadow-sm"
            >
              {/* Nama & Status */}
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm font-semibold text-neutral-800">{l.user_nama}</p>

                <span
                  className={`text-xs px-2 py-1 rounded font-semibold ${
                    l.status?.toLowerCase().includes('setuju')
                      ? 'bg-green-600/20 text-green-700'
                      : l.status?.toLowerCase().includes('tolak')
                      ? 'bg-red-600/20 text-red-700'
                      : 'bg-yellow-600/20 text-yellow-700'
                  }`}
                >
                  {l.status || 'Belum Diverifikasi'}
                </span>
              </div>

              {/* Tanggal */}
              <div className="flex items-center text-xs text-neutral-600 mb-2">
                <Clock size={12} className="mr-1" /> {l.tanggal}
              </div>

              {/* Kegiatan */}
              <p className="text-xs text-neutral-700 mb-1">
                <span className="font-semibold text-neutral-600">Kegiatan:</span>{' '}
                {l.kegiatan || '-'}
              </p>

              {/* Catatan Guru */}
              <p className="text-xs text-neutral-600 italic">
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
