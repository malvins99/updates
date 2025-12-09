'use client'

import React, { useState } from 'react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabaseClient'
import { ChevronDown, Bell } from 'lucide-react'

type Props = {
  email: string | null
  role: 'siswa' | 'guru'
  foto?: string | null
  onOpenEdit: () => void
}

export default function DropdownProfile({ email, role, foto, onOpenEdit }: Props) {
  const [open, setOpen] = useState(false)
  const router = useRouter()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    localStorage.clear()
    router.push('/')
  }

  return (
    <div className="relative">
      {/* BUTTON PROFILE */}
      <button
        onClick={() => setOpen((s) => !s)}
        className="flex items-center gap-3 px-3 py-2 rounded-lg bg-white/40 border border-white/30 shadow-sm hover:bg-white/60 transition backdrop-blur-lg"
      >
        <Avatar className="h-9 w-9 border border-white/50 shadow-sm bg-gray-200 overflow-hidden">
          {foto ? (
            <img src={foto} alt="foto profile" className="w-full h-full object-cover" />
          ) : (
            <AvatarFallback className="text-[#0D4C92] font-semibold">
              {email ? email.charAt(0).toUpperCase() : 'G'}
            </AvatarFallback>
          )}
        </Avatar>

        <ChevronDown size={16} className="text-[#0D4C92]" />
      </button>

      {/* DROPDOWN */}
      {open && (
        <div
          className="absolute right-0 mt-2 w-56 bg-white/90 backdrop-blur-xl border border-white/60 rounded-xl shadow-lg p-2 z-50 animate-scaleFade"
        >
          {/* Notifikasi */}
          <button
            onClick={() => {
              setOpen(false)
              router.push('/notifikasi')
            }}
            className="w-full text-left px-4 py-2 hover:bg-[#E9F1FF] rounded-md flex items-center gap-2 transition"
          >
            <Bell size={16} className="text-[#0D4C92]" />
            Lihat Notifikasi
          </button>

          <div className="border-t border-gray-300 my-2" />

          {/* Edit akun */}
          <button
            onClick={() => {
              setOpen(false)
              onOpenEdit()
            }}
            className="w-full text-left px-4 py-2 hover:bg-[#E9F1FF] rounded-md transition"
          >
            Edit Akun
          </button>

          <div className="border-t border-gray-300 my-2" />

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="w-full text-left px-4 py-2 hover:bg-red-100 text-red-600 rounded-md transition"
          >
            Keluar
          </button>
        </div>
      )}

      {/* ANIMATION STYLE */}
      <style>{`
        @keyframes scaleFade {
          0% { opacity: 0; transform: scale(0.9); }
          100% { opacity: 1; transform: scale(1); }
        }
        .animate-scaleFade {
          animation: scaleFade .18s ease-out forwards;
        }
      `}</style>
    </div>
  )
}
