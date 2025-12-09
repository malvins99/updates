'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { subDays, startOfMonth, endOfMonth } from 'date-fns'

export default function useAnalytics(filter: string) {
  const [loading, setLoading] = useState(true)
  const [users, setUsers] = useState<any[]>([])

  useEffect(() => {
    fetchData()
  }, [filter])

  const fetchData = async () => {
    setLoading(true)
    let query = supabase.from('users').select('*')

    const now = new Date()

    switch (filter) {
      case 'today':
        query = query.gte('created_at', now.toISOString().split('T')[0])
        break
      case 'yesterday':
        query = query.gte('created_at', subDays(now, 1).toISOString().split('T')[0])
        break
      case 'last7':
        query = query.gte('created_at', subDays(now, 7).toISOString())
        break
      case 'last30':
        query = query.gte('created_at', subDays(now, 30).toISOString())
        break
      case 'thisMonth':
        query = query
          .gte('created_at', startOfMonth(now).toISOString())
          .lte('created_at', endOfMonth(now).toISOString())
        break
      case 'all':
      default:
        break
    }

    const { data, error } = await query
    if (!error) setUsers(data || [])
    setLoading(false)
  }

  const totalGuru = users.filter((u) => u.role === 'guru').length
  const totalSiswa = users.filter((u) => u.role === 'siswa').length

  // Line chart growth per month (simple count)
  const growthData = Object.values(
    users.reduce((acc, user) => {
      const month = new Date(user.created_at).toLocaleString('default', { month: 'short' })
      acc[month] = acc[month] ? acc[month] + 1 : 1
      return acc
    }, {})
  )

  return { loading, totalGuru, totalSiswa, users, growthData }
}
