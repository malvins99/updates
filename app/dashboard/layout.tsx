'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Home, Building2, Briefcase, BookOpen } from 'lucide-react'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [role, setRole] = useState<string>('guru')

  useEffect(() => {
    const email = localStorage.getItem('userEmail')
    const userRole = localStorage.getItem('userRole') || 'guru'
    setUserEmail(email || 'guru@sekolah.id')
    setRole(userRole)
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('userEmail')
    localStorage.removeItem('userRole')
    localStorage.removeItem('userId')
    localStorage.removeItem('userNama')
    router.push('/')
  }

  const menuItems = [
    { icon: Home, label: 'Dashboard', sub: 'Beranda utama', route: '/dashboard' },
    { icon: Building2, label: 'DUDI', sub: 'Data Dunia Usaha', route: '/dashboard/dudi' },
    { icon: Briefcase, label: 'Magang', sub: 'Kegiatan magang', route: '/dashboard/magang' },
    { icon: BookOpen, label: 'Logbook', sub: 'Catatan harian', route: '/dashboard/logbook' },
  ]

  const handleRoute = (route: string) => {
    // 🔹 Routing logika khusus untuk DUDI dan Logbook
    if (route === '/dashboard/dudi') {
      if (role === 'siswa') router.push('/dashboard/dudi/siswa')
      else router.push('/dashboard/dudi')
      return
    }

    if (route === '/dashboard/logbook') {
      if (role === 'siswa') router.push('/dashboard/logbook/siswa')
      else router.push('/dashboard/logbook')
      return
    }

    if (route === '/dashboard/magang') {
      if (role === 'siswa') router.push('/dashboard/magang/siswa')
      else router.push('/dashboard/magang')
      return
    }

    // 🔹 Route normal lainnya
    router.push(route)
  }

  return (
    <div className="flex h-screen bg-black text-white">
      {/* Sidebar */}
      <aside className="w-60 bg-neutral-900 p-4 flex flex-col justify-between border-r border-neutral-800 shadow-md">
        <div>
          <h2 className="text-2xl font-bold mb-2 text-white tracking-wide">Magang Management</h2>
          <div className="text-xs text-gray-400 mb-4 leading-tight">
            <p>SMKN 2 Malang</p>
            <p>Sistem Laporan Magang</p>
          </div>
          <Separator className="bg-neutral-700 mb-4" />

          <div className="flex flex-col space-y-3">
            {menuItems.map((item, idx) => (
              <Button
                key={idx}
                className="bg-[#03346E] hover:bg-[#022856] text-white font-medium w-full justify-start h-16 flex flex-col items-start px-3 py-2"
                onClick={() => handleRoute(item.route)}
              >
                <div className="flex items-center gap-2">
                  <item.icon size={20} />
                  <span className="text-base font-semibold">{item.label}</span>
                </div>
                <span className="text-[10px] text-gray-300 ml-6">{item.sub}</span>
              </Button>
            ))}
          </div>
        </div>

        <Button
          variant="secondary"
          className="bg-neutral-700 hover:bg-neutral-600 text-white w-full mt-6"
          onClick={handleLogout}
        >
          Kembali ke Login
        </Button>
      </aside>

      {/* Konten */}
      <div className="flex flex-col flex-1">
        <header className="bg-neutral-900 border-neutral-800 shadow-md flex justify-between items-center px-6 py-3">
          <h1 className="text-lg font-semibold">Dashboard</h1>
          <div className="flex items-center gap-3">
            <span className="text-sm text-neutral-300">{userEmail}</span>
            <Avatar className="h-9 w-9 bg-neutral-700">
              <AvatarFallback>
                {userEmail ? userEmail.charAt(0).toUpperCase() : 'G'}
              </AvatarFallback>
            </Avatar>
          </div>
        </header>

        <main className="flex-1 p-6 overflow-y-auto">{children}</main>
      </div>
    </div>
  )
}
