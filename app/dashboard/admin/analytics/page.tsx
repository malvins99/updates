'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'

export default function AdminPage() {
  const [role, setRole] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const checkRole = async () => {
      try {
        const { data: auth } = await supabase.auth.getUser()
        const email = auth.user?.email

        if (!email) {
          setRole(null)
          setLoading(false)
          return
        }

        // Ambil role langsung dari tabel guru
        const { data: guru, error } = await supabase
          .from('guru')
          .select('role')
          .eq('email', email)
          .single()

        if (error || !guru) {
          setRole(null)
        } else {
          setRole(guru.role?.toLowerCase().trim())
        }

      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    checkRole()
  }, [])

  if (loading) return <div className="p-6 text-center">⏳ Loading...</div>

  if (role !== 'guru') {
    return (
      <div className="flex items-center justify-center h-screen text-center">
        <div className="bg-red-500 text-white px-6 py-4 text-lg rounded-xl shadow-lg">
          ❌ Akses Ditolak — Halaman ini hanya untuk role <b>Guru</b>.
        </div>
      </div>
    )
  }

  return (
    <div className="w-full min-h-screen bg-linear-to-b from-[#1d1f27] to-[#13151b] p-6 text-white">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">📌 Dashboard Admin</h1>
      </div>

      <div
        className="
          grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6
          transition-all duration-300
        "
      >
        <div className="bg-[#21232e] p-6 rounded-xl shadow hover:scale-[1.02] transition cursor-pointer">
          <h2 className="font-semibold text-lg mb-2">📚 Kelola Materi</h2>
          <p className="opacity-70 text-sm">Tambah, edit, dan hapus materi pembelajaran.</p>
        </div>

        <div className="bg-[#21232e] p-6 rounded-xl shadow hover:scale-[1.02] transition cursor-pointer">
          <h2 className="font-semibold text-lg mb-2">👥 Kelola Users</h2>
          <p className="opacity-70 text-sm">Kelola akun siswa dan guru.</p>
        </div>

        <div className="bg-[#21232e] p-6 rounded-xl shadow hover:scale-[1.02] transition cursor-pointer">
          <h2 className="font-semibold text-lg mb-2">📊 Statistik</h2>
          <p className="opacity-70 text-sm">Pantau aktivitas dan progress sistem.</p>
        </div>
      </div>
    </div>
  )
}
