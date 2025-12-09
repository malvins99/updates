'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { useRouter } from 'next/navigation'
import { Bell } from 'lucide-react'

interface NotifikasiDudi {
  id: string
  nama_dudi: string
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
    const fetchNotifikasi = async () => {
      const { data, error } = await supabase
        .from('dudi')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5)

      if (!error && data) setNotifikasi(data)
    }

    fetchNotifikasi()

    const subscription = supabase
      .channel('dudi-notifikasi')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'dudi' },
        (payload) => {
          setNotifikasi((prev) => [
            payload.new as NotifikasiDudi,
            ...prev.slice(0, 4),
          ])
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(subscription)
    }
  }, [])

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

              {/* Button */}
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
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
