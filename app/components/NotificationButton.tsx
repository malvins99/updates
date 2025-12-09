'use client'

import { useEffect, useState, useRef } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { useRouter } from 'next/navigation'
import { Bell } from 'lucide-react'

interface Props {
  userId: string
  role: 'siswa' | 'guru'
}

interface Notifikasi {
  id: string
  title: string
  body: string
  url: string
  created_at: string
}

export default function NotificationButton({ userId, role }: Props) {
  const [open, setOpen] = useState(false)
  const [notifications, setNotifications] = useState<Notifikasi[]>([])
  const dropdownRef = useRef<HTMLDivElement>(null)
  const router = useRouter()

  // Realtime listener Supabase
  useEffect(() => {
    const channel = supabase.channel(`notifikasi-user-${userId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'notifikasi', filter: `user_id=eq.${userId}` },
        (payload: { new: Notifikasi }) => {
          setNotifications(prev => [payload.new, ...prev].slice(0, 5))
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [userId])

  // Klik di luar dropdown menutup
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleClickNotification = (url: string) => {
    setOpen(false)
    router.push(url)
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button onClick={() => setOpen(!open)} className="relative">
        <Bell size={24} />
        {notifications.length > 0 && (
          <span className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center">
            {notifications.length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-64 bg-white text-black rounded-lg shadow-lg overflow-hidden z-50">
          {notifications.length === 0 ? (
            <div className="p-3 text-sm text-gray-600">Tidak ada notifikasi</div>
          ) : (
            notifications.map((notif) => (
              <button
                key={notif.id}
                className="w-full text-left px-3 py-2 hover:bg-gray-100 transition-colors text-sm"
                onClick={() => handleClickNotification(notif.url)}
              >
                <div className="font-semibold">{notif.title}</div>
                <div className="text-gray-600 text-xs">{notif.body}</div>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  )
}
