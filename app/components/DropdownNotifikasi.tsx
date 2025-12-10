'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { useRouter } from 'next/navigation'
import { Bell, Trash2 } from 'lucide-react'

interface NotifikasiDudi {
  id: string
  dudi_id?: string
  nama_dudi?: string
  created_at: string
}

interface Props {
  userId: string
  role: 'siswa' | 'guru'
}

export default function DropdownNotifikasi({ userId, role }: Props) {
  const [notifikasi, setNotifikasi] = useState<NotifikasiDudi[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const router = useRouter()

  useEffect(() => {
    let isMounted = true

    const fetchNotifikasi = async () => {
      console.log('[DropdownNotifikasi] fetchNotifikasi: start')

      const { data, error } = await supabase
        .from('notifikasi')
        .select('id, user_id, body, created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(5)

      if (error) {
        console.error('[DropdownNotifikasi] fetchNotifikasi error:', error)
        return
      }

      if (!data) {
        console.log('[DropdownNotifikasi] fetchNotifikasi: no data')
        return
      }

      console.log('[DropdownNotifikasi] fetchNotifikasi data:', data)

      // Ambil nama DUDI dari body
      const dudiNames = data
        .map((n) => {
          const match = n.body.match(/DUDI (.+?) (telah|sudah)/)
          if (match) return match[1]
          return null
        })
        .filter(Boolean) as string[]

      console.log('[DropdownNotifikasi] extracted dudiNames:', dudiNames)

      let dudiMap: Record<string, string> = {}
      if (dudiNames.length > 0) {
        const { data: dudiData, error: dudiError } = await supabase
          .from('dudi')
          .select('id, nama')
          .in('nama', dudiNames)

        if (dudiError) {
          console.error('[DropdownNotifikasi] fetch DUDI error:', dudiError)
        }

        if (dudiData) {
          dudiMap = Object.fromEntries(dudiData.map((d) => [d.nama, d.nama]))
          console.log('[DropdownNotifikasi] dudiMap:', dudiMap)
        }
      }

      const notificationsWithDudi = data.map((n) => {
        const match = n.body.match(/DUDI (.+?) (telah|sudah)/)
        const namaDudi = match ? dudiMap[match[1]] ?? match[1] : n.body
        return {
          id: n.id,
          nama_dudi: namaDudi,
          created_at: n.created_at,
        }
      })

      console.log('[DropdownNotifikasi] notificationsWithDudi:', notificationsWithDudi)

      if (isMounted) setNotifikasi(notificationsWithDudi)
    }

    fetchNotifikasi()

    // Realtime subscription
    const subscription = supabase
      .channel('notifikasi-channel')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'notifikasi' },
        (payload) => {
          console.log('[DropdownNotifikasi] realtime payload:', payload)
          const match = payload.new.body.match(/DUDI (.+?) (telah|sudah)/)
          const namaDudi = match ? match[1] : payload.new.body
          const newNotif: NotifikasiDudi = {
            id: payload.new.id,
            nama_dudi: namaDudi,
            created_at: payload.new.created_at,
          }
          setNotifikasi((prev) => [newNotif, ...prev.slice(0, 4)])
        }
      )
      .subscribe()

    return () => {
      isMounted = false
      supabase.removeChannel(subscription)
    }
  }, [userId])

  const handleHapus = async (id: string) => {
    console.log('[DropdownNotifikasi] handleHapus id:', id)
    const { error } = await supabase.from('notifikasi').delete().eq('id', id)
    if (!error) {
      setNotifikasi((prev) => prev.filter((n) => n.id !== id))
      console.log('[DropdownNotifikasi] Hapus berhasil')
    } else {
      console.error('[DropdownNotifikasi] Hapus error:', error)
    }
  }

  return (
    <div className="relative">
      {/* Bell Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="
          p-2 rounded-full 
          bg-orange-100/40 
          backdrop-blur-md 
          transition-all 
          shadow-md
          hover:bg-orange-200/60 
          hover:shadow-orange-300/50 
          hover:shadow-lg
        "
      >
        <Bell className="text-orange-500" />
      </button>

      {isOpen && (
        <div className="
          absolute right-0 mt-3 w-80 
          bg-white/95 
          backdrop-blur-lg 
          border border-orange-200 
          rounded-xl 
          shadow-xl 
          z-1100 text-gray-900 
          overflow-hidden
          animate-fadeIn
        ">
          
          {/* Header */}
          <div className="p-3 font-semibold bg-gradient-to-r from-orange-500 to-red-500 text-white text-sm">
            Notifikasi DUDI Baru
          </div>

          {/* Empty */}
          {notifikasi.length === 0 && (
            <div className="p-3 text-gray-600 text-sm">Tidak ada notifikasi</div>
          )}

          {/* Items */}
          {notifikasi.map((item) => (
            <div
              key={item.id}
              className="
                flex justify-between items-center 
                p-3 
                border-b border-gray-100 
                hover:bg-orange-50/70 
                transition-all 
                cursor-pointer
              "
            >
              <div>
                <div className="font-medium text-gray-800">
                  {item.nama_dudi}
                </div>
                <div className="text-xs text-gray-500">
                  {new Date(item.created_at).toLocaleString()}
                </div>
              </div>

              {/* Buttons Container */}
              <div className="flex gap-2">
                {/* Kunjungi Button */}
                <button
                  onClick={() =>
                    router.push(
                      role === 'siswa'
                        ? '/dashboard/dudi/siswa'
                        : '/dashboard/dudi'
                    )
                  }
                  className="
                    px-3 py-1 rounded-lg text-xs text-white font-semibold 
                    bg-gradient-to-r from-orange-500 to-red-500 
                    hover:from-orange-600 hover:to-red-600 
                    shadow-md 
                    hover:shadow-lg 
                    transition-all
                  "
                >
                  Kunjungi
                </button>

                {/* Hapus Button */}
                <button
                  onClick={() => handleHapus(item.id)}
                  className="
                    px-3 py-1 rounded-lg text-xs text-white font-semibold 
                    bg-red-500 hover:bg-red-600 
                    shadow-md 
                    hover:shadow-lg 
                    transition-all
                    flex items-center gap-1
                  "
                >
                  <Trash2 className="w-3 h-3" /> Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
