'use client'

import { useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')

    // 1️⃣ LOGIN PAKAI SUPABASE AUTH
    const { data: loginData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (authError || !loginData.user) {
      setError('Email atau password salah!')
      return
    }

    const user = loginData.user
    const userId = user.id

    // 2️⃣ CARI ROLE DI TABEL SISWA
    let roleData = null

    const { data: siswa } = await supabase
      .from('siswa')
      .select('id, nama, role')
      .eq('user_id', userId)
      .maybeSingle()

    if (siswa) roleData = siswa

    // 3️⃣ JIKA BUKAN SISWA, CEK DI TABEL GURU
    if (!roleData) {
      const { data: guru } = await supabase
        .from('guru')
        .select('id, nama, role')
        .eq('user_id', userId)
        .maybeSingle()

      if (guru) roleData = guru
    }

    // 4️⃣ TIDAK ADA DI TABEL MANA PUN → ERROR
    if (!roleData) {
      setError('Akun tidak memiliki role. Hubungi admin.')
      return
    }

    // 5️⃣ SIMPAN KE LOCAL STORAGE
    localStorage.setItem('userEmail', email)
    localStorage.setItem('userRole', roleData.role)
    localStorage.setItem('userNama', roleData.nama)
    localStorage.setItem('userId', userId)

    // 6️⃣ REDIRECT SESUAI ROLE
    if (roleData.role === 'guru') {
      router.push('/dashboard/guru')
    } else if (roleData.role === 'siswa') {
      router.push('/dashboard/siswa')
    } else {
      router.push('/dashboard')
    }
  }

  return (
    <div style={{ padding: 40 }}>
      <h1>Login</h1>

      <form onSubmit={handleLogin}>
        <input
          type="email"
          placeholder="Email"
          onChange={(e) => setEmail(e.target.value)}
          required
        /><br /><br />

        <input
          type="password"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
          required
        /><br /><br />

        <button type="submit">Masuk</button>
      </form>

      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  )
}
