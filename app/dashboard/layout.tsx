'use client'

import { useRouter, usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Home, Building2, Briefcase, BookOpen, Menu, X, LogOut } from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import DropdownProfile from '@/app/components/DropdownProfile'
import EditAccountModal from '@/app/components/EditAccountModal'
import { useUser } from '@/app/context/UserContext'
import DropdownNotifikasi from '../components/DropdownNotifikasi'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {

  const router = useRouter()
  const pathname = usePathname()
  const { profile, refreshProfile } = useUser()
  const [role, setRole] = useState<'siswa' | 'guru'>('guru')
  const [editOpen, setEditOpen] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    setRole((localStorage.getItem('userRole') ?? 'siswa') as 'siswa' | 'guru')
  }, [])

  useEffect(() => setSidebarOpen(false), [pathname])

  const menuItems = [
    { icon: Home, label: 'Dashboard', sub: 'Beranda utama', route: '/dashboard' },
    { icon: Building2, label: 'DUDI', sub: 'Data Dunia Usaha', route: '/dashboard/dudi' },
    { icon: Briefcase, label: 'Magang', sub: 'Kegiatan magang', route: '/dashboard/magang' },
    { icon: BookOpen, label: 'Logbook', sub: 'Catatan harian', route: '/dashboard/logbook' },
  ]

  const handleRoute = (route: string) => {
    const r = {
      '/dashboard/dudi': role === 'siswa' ? '/dashboard/dudi/siswa' : route,
      '/dashboard/logbook': role === 'siswa' ? '/dashboard/logbook/siswa' : route,
      '/dashboard/magang': role === 'siswa' ? '/dashboard/magang/siswa' : route,
    }
    router.push(r[route as keyof typeof r] ?? route)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    localStorage.clear()
    router.push('/')
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-[#FFF9EF] to-[#FFF3DA] text-white flex overflow-hidden font-sans relative">

      {/* === ORANGE BUBBLES === */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        {/* Bubble besar soft orange */}
        <div className="w-1/2 h-1/2 bg-[#FFE6CC]/60 rounded-full absolute -top-16 -left-16"></div>

        {/* Bubble kecil */}
        <div className="w-1/3 h-1/3 bg-[#FFE6CC]/50 rounded-full absolute bottom-0 right-0"></div>
      </div>

      {/* SIDEBAR DESKTOP */}
      <aside className="hidden lg:flex fixed top-0 left-0 h-full w-60 bg-white/20 backdrop-blur-md border-r border-white/30 p-4 flex-col justify-between shadow-xl shadow-black/10 z-10">

        <div>
          <h2 className="text-2xl text-black font-semibold tracking-wide mb-2">Magang Management</h2>
          <p className="text-sm text-black/70 leading-tight mb-4">SMKN 2 Malang<br/>Sistem Pelaporan Magang</p>
          <Separator className="mb-4 bg-black/10" />

          <div className="flex flex-col gap-3 overflow-y-auto">
            {menuItems.map((item, i) => (
              <Button
                key={i}
                className="bg-white/40 hover:bg-white/50 justify-start flex-col items-start h-16 px-3 shadow-md shadow-black/10
                          transition-all duration-300 rounded-lg overflow-visible z-10 text-black
                          focus:outline-none focus:ring-0"
                onClick={() => handleRoute(item.route)}
              >
                <div className="flex items-center gap-2">
                  <item.icon size={20} className="text-black"/>
                  <span className="font-semibold">{item.label}</span>
                </div>
                <span className="text-[10px] text-black/60 ml-6 font-medium">{item.sub}</span>
              </Button>
            ))}
          </div>
        </div>

            {role === 'guru' && (
              <Button
                className="mb-3 bg-[#FF8C42]/50 hover:bg-[#FF8C42]/70 text-black shadow-md shadow-black/10 transition-all duration-300 rounded-lg overflow-visible z-10"
                onClick={() => router.push('/dashboard/admin/analytics')}
              >
                🛠 Admin Panel
              </Button>
            )}

            <Button
              className="bg-white/40 hover:bg-white/50 text-black shadow-md shadow-black/10 transition-all duration-300
                        rounded-lg overflow-visible z-10"
              onClick={handleLogout}>
              <LogOut size={18}/> Logout
            </Button>

      </aside>

      {/* BACKDROP MOBILE */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* SIDEBAR MOBILE */}
      <aside
        className={`lg:hidden fixed z-50 top-0 left-0 h-full w-64 bg-white/40 backdrop-blur-md border-r border-white/30 p-4 
        transition-transform duration-300 shadow-xl shadow-black/20 flex flex-col text-black
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-semibold">Menu</h2>
          <button onClick={() => setSidebarOpen(false)}>
            <X size={22} />
          </button>
        </div>

        <div className="flex flex-col gap-3 flex-1 overflow-y-auto">
          {menuItems.map((item, i) => (
            <Button
              key={i}
              className="bg-white/40 hover:bg-white/50 justify-start shadow-lg shadow-black/10 transition-all duration-300 rounded-lg text-black"
              onClick={() => handleRoute(item.route)}
            >
              <item.icon size={18}/> <span className="ml-2">{item.label}</span>
            </Button>
          ))}
        </div>

        {role === 'guru' && (
            <Button
              className="mt-3 bg-[#FF8C42]/50 hover:bg-[#FF8C42]/70 text-black shadow-md shadow-black/10 transition-all duration-300 rounded-lg"
              onClick={() => {
                setSidebarOpen(false)
                router.push('/dashboard/admin/analytics')
              }}
            >
              🛠 Admin Panel
            </Button>
          )}


        <Button
          className="mt-6 w-full bg-white/40 hover:bg-white/50 shadow-md text-black shadow-black/10 transition-all duration-300 rounded-lg"
          onClick={handleLogout}>
          <LogOut size={18}/> Logout
        </Button>
      </aside>

      {/* MAIN AREA */}
      <div className="flex flex-col flex-1 overflow-hidden lg:ml-60 relative z-10">

        {/* MOBILE TOP */}
        <header className="lg:hidden flex justify-between items-center bg-white/40 backdrop-blur-md px-4 py-3 border-b border-white/40 shadow-md text-black shadow-black/10">
          <button onClick={() => setSidebarOpen(true)}><Menu size={24}/></button>
          <span className="font-semibold text-lg">Dashboard</span>
          <div className="flex items-center z-1000 gap-2">
            {profile?.id && role === 'siswa' && (
              <DropdownNotifikasi userId={profile.id} role={role} />
            )}
            <DropdownProfile email={profile?.email ?? ''} role={role} foto={profile?.foto ?? undefined} onOpenEdit={() => setEditOpen(true)} />
          </div>
        </header>

        {/* DESKTOP TOPBAR */}
        <header className="hidden lg:flex items-center justify-between bg-white/30 backdrop-blur-md px-6 py-3 border-b border-white/40 shadow-md shadow-black/10 text-black">
          <h1 className="text-lg font-semibold">Dashboard</h1>
          <div className="flex items-center z-1000 gap-2 text-black/80">
              {profile?.email}
              {profile?.id && role === 'siswa' && (
                <DropdownNotifikasi userId={profile.id} role={role} />
              )}
              <DropdownProfile email={profile?.email ?? ''} role={role} foto={profile?.foto ?? undefined} onOpenEdit={() => setEditOpen(true)} />
            </div>
        </header>

        {/* CONTENT */}
        <main className="flex-1 overflow-y-auto p-4 pb-28 lg:p-6 text-black">
          <div className="w-full max-w-6xl mx-auto space-y-4">
            {children}
          </div>
        </main>
      </div>

      {/* MOBILE BOTTOM NAV */}
      <nav className="lg:hidden fixed bottom-0 left-0 w-full bg-white/40 backdrop-blur-md border-t border-white/40 flex justify-around py-4 gap-4 z-50 shadow-xl shadow-black/10 text-black">
        {menuItems.map((item, i) => (
          <button 
            key={i} 
            onClick={() => handleRoute(item.route)} 
            className="flex flex-col items-center text-xs gap-1 px-2 transition-all"
          >
            <item.icon size={20}/>
            {item.label}
          </button>
        ))}
      </nav>

      <EditAccountModal open={editOpen} onClose={() => setEditOpen(false)} role={role} onProfileUpdated={refreshProfile}/>
    </div>
  )
}
