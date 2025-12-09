'use client'

import { useEffect } from 'react'
import { supabase } from '@/lib/supabaseClient'

interface Props {
  userId: string
}

export default function NotificationSetup({ userId }: Props) {
  useEffect(() => {
    if ('Notification' in window) Notification.requestPermission()

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js')
        .then(() => console.log('Service Worker registered'))
        .catch(err => console.error('SW registration failed:', err))
    }

    // Supabase Realtime terbaru
    const channel = supabase.channel(`notifikasi-user-${userId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'notifikasi', filter: `user_id=eq.${userId}` },
        (payload) => {
          console.log('New notification:', payload.new)
          if (navigator.serviceWorker.controller) {
            navigator.serviceWorker.controller.postMessage(payload.new)
          }
        }
      )
      .subscribe()

    return () => {
      // Unsubscribe channel
      supabase.removeChannel(channel)
    }
  }, [userId])

  return null
}
