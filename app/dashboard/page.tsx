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
  const [role, setRole] = useState('guru')
  const [loading, setLoading] = useState(true)
  const [summaryData, setSummaryData] = useState([
    { icon: GraduationCap, label: 'Total Siswa Magang', value: 0, color: 'bg-blue-600' },
    { icon: Users, label: 'Total Siswa Terdaftar', value: 0, color: 'bg-green-600' },
    { icon: ClipboardList, label: 'Logbook Hari Ini', value: 0, color: 'bg-yellow-600' },
    { icon: Building2, label: 'Perusahaan Aktif', value: 0, color: 'bg-purple-600' },
  ])

  useEffect(() => {
    const storedRole = localStorage.getItem('userRole') || 'guru'
    setRole(storedRole)

    const fetchData = async () => {
      setLoading(true)

      const { count: totalSiswaMagang } = await supabase
        .from('siswa_magang')
        .select('id', { count: 'exact', head: true })

      const { count: totalSiswa } = await supabase
        .from('siswa')
        .select('id', { count: 'exact', head: true })

      const { count: logbookHariIni } = await supabase
        .from('logbook')
        .select('id', { count: 'exact', head: true })



      const { count: perusahaanAktif } = await supabase
        .from('dudi')
        .select('id', { count: 'exact', head: true })

      setSummaryData([
        { icon: GraduationCap, label: 'Total Siswa Magang', value: totalSiswaMagang ?? 0, color: 'bg-blue-600' },
        { icon: Users, label: 'Total Siswa Terdaftar', value: totalSiswa ?? 0, color: 'bg-green-600' },
        { icon: ClipboardList, label: 'Logbook Hari Ini', value: logbookHariIni ?? 0, color: 'bg-yellow-600' },
        { icon: Building2, label: 'Perusahaan Aktif', value: perusahaanAktif ?? 0, color: 'bg-purple-600' },
      ])

      setLoading(false)
    }

    fetchData()
  }, [])

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {summaryData.map((item, idx) => (
          <Card key={idx} className="bg-neutral-950 border border-neutral-800 shadow-md hover:shadow-lg transition-all">
            <CardContent className="p-6 flex flex-col items-center text-center text-neutral-200">
              <div className={`w-14 h-14 ${item.color} rounded-full flex items-center justify-center mb-3`}>
                <item.icon size={28} className="text-white" />
              </div>
              <p className="text-3xl font-bold">{item.value}</p>
              <p className="text-sm text-gray-400 mt-1">{item.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <MagangTerbaru />
          <LogbookTerbaru />
        </div>

        <div className="space-y-6">
          <ProgressOverview />
          <DudiAktif />
        </div>
      </div>
    </div>
  )
}
