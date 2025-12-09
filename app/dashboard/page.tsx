'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Users, GraduationCap, ClipboardList, Building2 } from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'

import MagangTerbaru from '../components/dashboard/MagangTerbaru'
import ProgressOverview from '../components/dashboard/ProgressOverview'
import DudiAktif from '../components/dashboard/DudiAktif'
import LogbookTerbaru from '../components/dashboard/LogbookTerbaru'

export default function DashboardPage() {
  const [role, setRole] = useState('')
  const [userNama, setUserNama] = useState('')
  const [userEmail, setUserEmail] = useState('')
  const [loading, setLoading] = useState(true)

  const [summaryData, setSummaryData] = useState([
    { icon: GraduationCap, label: 'Total Siswa Magang', value: 0, color: 'bg-blue-500' },
    { icon: Users, label: 'Total Siswa Terdaftar', value: 0, color: 'bg-green-500' },
    { icon: ClipboardList, label: 'Logbook Hari Ini', value: 0, color: 'bg-yellow-400' },
    { icon: Building2, label: 'Perusahaan Aktif', value: 0, color: 'bg-purple-500' },
  ])

  useEffect(() => {
    async function init() {
      const { data: sessionData } = await supabase.auth.getSession()
      const user = sessionData?.session?.user
      if (!user) return

      setUserEmail(user.email || '')

      const { data: guru } = await supabase
        .from('guru')
        .select('nama, role')
        .eq('user_id', user.id)
        .maybeSingle()

      if (guru) {
        setUserNama(guru.nama || '')
        setRole('guru')

        localStorage.setItem('userId', user.id)
        localStorage.setItem('userNama', guru.nama || '')
        localStorage.setItem('userEmail', user.email || '')
        localStorage.setItem('userRole', 'guru')

        setLoading(false)
        return
      }

      const { data: siswa } = await supabase
        .from('siswa')
        .select('nama, role')
        .eq('user_id', user.id)
        .maybeSingle()

      if (siswa) {
        setUserNama(siswa.nama || '')
        setRole('siswa')

        localStorage.setItem('userId', user.id)
        localStorage.setItem('userNama', siswa.nama || '')
        localStorage.setItem('userEmail', user.email || '')
        localStorage.setItem('userRole', 'siswa')
      }

      setLoading(false)
    }

    init()
  }, [])

  useEffect(() => {
    async function fetchSummary() {
      const [a, b, c, d] = await Promise.all([
        supabase.from('siswa_magang').select('id', { count: 'exact', head: true }),
        supabase.from('siswa').select('id', { count: 'exact', head: true }),
        supabase.from('logbook').select('id', { count: 'exact', head: true }),
        supabase.from('dudi').select('id', { count: 'exact', head: true })
      ])

      setSummaryData([
        { icon: GraduationCap, label: 'Total Siswa Magang', value: a.count ?? 0, color: 'bg-blue-500' },
        { icon: Users, label: 'Total Siswa Terdaftar', value: b.count ?? 0, color: 'bg-green-500' },
        { icon: ClipboardList, label: 'Logbook Hari Ini', value: c.count ?? 0, color: 'bg-yellow-400' },
        { icon: Building2, label: 'Perusahaan Aktif', value: d.count ?? 0, color: 'bg-purple-500' },
      ])
    }

    fetchSummary()
  }, [])

  // ===============================
  // LOADING SKELETON
  // ===============================
  if (loading) {
    return (
      <div className="space-y-6 p-6 bg-gradient-to-b from-[#FFF8E7] to-[#FFEFD5] min-h-screen relative overflow-hidden">

        <div className="absolute w-96 h-96 bg-orange-200/40 rounded-full -top-20 -left-20 blur-xl"></div>
        <div className="absolute w-72 h-72 bg-orange-300/30 rounded-full bottom-0 right-0 blur-xl"></div>

        <div className="flex justify-end mb-4">
          <div className="text-right space-y-2">
            <div className="h-5 w-32 bg-black/10 rounded"></div>
            <div className="h-4 w-40 bg-black/10 rounded"></div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => (
            <Card key={i} className="bg-black/10 border border-black/10">
              <CardContent className="p-6 flex flex-col items-center text-center">
                <div className="w-14 h-14 bg-black/10 rounded-full mb-3"></div>
                <div className="h-7 w-16 bg-black/10 rounded mb-2"></div>
                <div className="h-4 w-24 bg-black/10 rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-4">
          <div className="space-y-6">
            <div className="h-60 bg-black/10 border border-black/10 rounded-xl"></div>
            <div className="h-60 bg-black/10 border border-black/10 rounded-xl"></div>
          </div>

          <div className="space-y-6">
            <div className="h-60 bg-black/10 border border-black/10 rounded-xl"></div>
            <div className="h-60 bg-black/10 border border-black/10 rounded-xl"></div>
          </div>
        </div>
      </div>
    )
  }

  // ===============================
  // BLOCKIR HALAMAN JIKA SISWA
  // ===============================
  if (!loading && role === 'siswa') {
    return (
      <div className="flex items-center justify-center h-screen text-center bg-gradient-to-b from-[#FFF8E7] to-[#FFEFD5] relative overflow-hidden">

        <div className="absolute w-96 h-96 bg-orange-200/40 rounded-full -top-20 -left-20 blur-xl"></div>
        <div className="absolute w-72 h-72 bg-orange-300/30 rounded-full bottom-0 right-0 blur-xl"></div>

        <div className="bg-white/70 border border-white/40 p-8 rounded-xl shadow-lg max-w-md backdrop-blur-md">
          <p className="text-black/70 text-sm">
            Halaman ini hanya dapat diakses oleh <span className="font-semibold">Guru</span>.
          </p>
        </div>
      </div>
    )
  }

  // ===============================
  // DASHBOARD GURU (FULL FIXED & RAPI)
  // ===============================
  return (
    <div className="space-y-8 p-6 bg-gradient-to-b from-[#FFF8E7] to-[#FFEFD5] min-h-screen relative overflow-hidden">

      {/* BACKGROUND DEKOR */}
      <div className="absolute w-96 h-96 bg-orange-200/40 rounded-full -top-20 -left-20 blur-xl"></div>
      <div className="absolute w-72 h-72 bg-orange-300/30 rounded-full bottom-0 right-0 blur-xl"></div>

      {/* HEADER */}
      <div className="flex justify-end text-black relative z-10">
        <div className="text-right">
          <p className="text-lg font-semibold">{userNama}</p>
          <p className="text-sm text-black/60">{userEmail}</p>
        </div>
      </div>

      {/* SUMMARY CARD */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 z-10 relative">
        {summaryData.map((item, idx) => (
          <Card key={idx} className="bg-white border backdrop-blur border-black/10 shadow-md hover:shadow-lg transition-all transform hover:scale-[1.03] rounded-xl">
            <CardContent className="p-6 flex flex-col items-center text-center">
              <div className={`w-14 h-14 ${item.color} rounded-full flex items-center justify-center mb-3`}>
                <item.icon size={28} className="text-white" />
              </div>
              <p className="text-3xl font-bold text-gray-800">{item.value}</p>
              <p className="text-sm text-gray-600 mt-1">{item.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* KONTEN UTAMA 2 KOLOM */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 z-10 relative">

        {/* Kolom kiri */}
        <div className="space-y-8">
          <div className="bg-white/80 backdrop-blur border border-black/10 rounded-2xl p-5 shadow-md">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">Data Magang</h2>
            <p className="text-gray-600 text-sm mb-4">Daftar siswa magang pada perusahaan mitra.</p>
            <MagangTerbaru />
          </div>

          <div className="bg-white/80 backdrop-blur border border-black/10 rounded-2xl p-5 shadow-md">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">Logbook Terbaru</h2>
            <LogbookTerbaru />
          </div>
        </div>

        {/* Kolom kanan */}
        <div className="space-y-8">
          <div className="bg-white/80 backdrop-blur border border-black/10 rounded-2xl p-5 shadow-md">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">Progress Overview</h2>
            <ProgressOverview />
          </div>

          <div className="bg-white/80 backdrop-blur border border-black/10 rounded-2xl p-5 shadow-md">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">DUDI Aktif</h2>
            <DudiAktif />
          </div>
        </div>

      </div>
    </div>
  )
}
