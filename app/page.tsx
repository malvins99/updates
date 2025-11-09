'use client'

import { useState, FormEvent } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    // 1️⃣ Login Supabase Auth
    const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (loginError || !loginData.user) {
      setError('Email atau password salah!')
      return
    }

    const user = loginData.user

    // 2️⃣ Ambil data dari tabel siswa/guru
    let userData: any = null
    let userError: any = null

    // cek di siswa
    const { data: siswaData, error: siswaError } = await supabase
      .from('siswa')
      .select('nama, role')
      .eq('user_id', user.id)
      .single()

    if (siswaData) {
      userData = siswaData
      userError = siswaError
    } else {
      // jika tidak ada di siswa, cek guru
      const { data: guruData, error: guruError } = await supabase
        .from('guru')
        .select('nama, role')
        .eq('user_id', user.id)
        .single()

      userData = guruData
      userError = guruError
    }

    if (userError || !userData) {
      setError('Data pengguna tidak ditemukan. Silakan hubungi admin.')
      return
    }

    // 3️⃣ Simpan ke localStorage
    localStorage.setItem('userEmail', user.email!)
    localStorage.setItem('userRole', userData.role)
    localStorage.setItem('userNama', userData.nama)
    localStorage.setItem('userId', user.id)

    // 4️⃣ Redirect ke dashboard sesuai role
    if (userData.role === 'guru') {
      router.push('/dashboard')
    } else {
      router.push('/dashboard')
    }
  }

  return (
    <main
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        flexDirection: 'column',
        backgroundColor: '#000',
        color: '#fff',
      }}
    >
      <h1 style={{ fontSize: '24px', marginBottom: '16px' }}>Login PKL</h1>

      <form
        onSubmit={handleLogin}
        style={{ display: 'flex', flexDirection: 'column', width: '250px' }}
      >
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{ marginBottom: '10px', padding: '8px' }}
          required
        />

        <input
          type="password"
          placeholder="Kata sandi"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ marginBottom: '10px', padding: '8px' }}
          required
        />

        <button
          type="submit"
          style={{
            padding: '8px',
            background: '#0070f3',
            color: 'white',
            border: 'none',
            cursor: 'pointer',
          }}
        >
          Masuk
        </button>

        {error && <p style={{ color: 'red', marginTop: '8px' }}>{error}</p>}
      </form>

      <button
        onClick={() => router.push('/register')}
        style={{
          marginTop: '16px',
          background: 'transparent',
          color: '#00bfff',
          border: 'none',
          textDecoration: 'underline',
          cursor: 'pointer',
        }}
      >
        Belum punya akun? Daftar di sini
      </button>
    </main>
  )
}
