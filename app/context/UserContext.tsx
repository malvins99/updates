'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { supabase } from '@/lib/supabaseClient'

type UserProfile = {
  id: string | null           // 🔥 Tambahkan ID
  nama: string | null
  email: string | null
  foto: string | null
  role: 'siswa' | 'guru' | null
}

type UserContextType = {
  profile: UserProfile | null
  refreshProfile: () => Promise<void>
}

const UserContext = createContext<UserContextType | undefined>(undefined)

export function UserProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<UserProfile | null>(null)

  async function refreshProfile() {
    const { data: auth } = await supabase.auth.getUser()
    const user = auth?.user
    if (!user) return setProfile(null)

    // Ambil role dari metadata Supabase Auth
    const role = (user.user_metadata.role as 'siswa' | 'guru') ?? 'siswa'

    // Ambil data siswa atau guru
    const { data } = await supabase
      .from(role)
      .select('id, nama, email, foto')      // 🔥 Pastikan ambil kolom id (uuid)
      .eq('user_id', user.id)
      .single()

    setProfile({
      id: data?.id ?? null,                  // 🔥 Simpan ID ke profile
      nama: data?.nama ?? user.user_metadata.full_name ?? null,
      email: data?.email ?? user.email ?? null,
      foto: data?.foto ?? null,
      role,
    })
  }

  useEffect(() => {
    refreshProfile()
  }, [])

  return (
    <UserContext.Provider value={{ profile, refreshProfile }}>
      {children}
    </UserContext.Provider>
  )
}

export function useUser() {
  const ctx = useContext(UserContext)
  if (!ctx) throw new Error('useUser must be used inside <UserProvider>')
  return ctx
}
