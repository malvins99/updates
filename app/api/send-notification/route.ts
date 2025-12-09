import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { title, message } = body

    // Gunakan Service Role Key untuk bypass RLS
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // Ambil semua siswa
    const { data: siswaList, error: siswaError } = await supabase
      .from('siswa')
      .select('user_id') // pastikan ini UUID auth.users

    if (siswaError) {
      console.error('Error fetch siswa:', siswaError)
      return NextResponse.json({ error: siswaError.message }, { status: 500 })
    }

    if (!siswaList || siswaList.length === 0) {
      return NextResponse.json({ success: true, message: 'Tidak ada siswa untuk dikirimi notifikasi.' })
    }

    // Insert ke tabel notifikasi
    const notifications = siswaList.map((s) => ({
      user_id: s.user_id, // harus UUID auth.users
      title,
      body: message,
      created_at: new Date().toISOString()
    }))

    const { error: insertError } = await supabase
      .from('notifikasi') // pastikan ini nama tabel benar
      .insert(notifications)

    if (insertError) {
      console.error('Error insert notifikasi:', insertError)
      return NextResponse.json({ error: insertError.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, message: 'Notifikasi berhasil dikirim ke siswa.' })

  } catch (error: any) {
    console.error('Unexpected API error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
