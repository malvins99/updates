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

    // Ambil user dari Supabase berdasarkan email dan password
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .eq('password', password)
      .single()

    if (error || !data) {
      setError('Email atau password salah!')
      return
    }

    // Simpan data user ke localStorage
    localStorage.setItem('userEmail', data.email)
    localStorage.setItem('userRole', data.role)
    localStorage.setItem('userId', data.id)            // ID siswa/guru → untuk filter logbook
    localStorage.setItem('userNama', data.nama || '')   // Nama siswa → digunakan di logbook

    // Redirect berdasarkan role
    if (data.role === 'guru') {
      router.push('/dashboard/guru')
    } else if (data.role === 'siswa') {
      router.push('/dashboard/siswa')
    } else {
      router.push('/dashboard') // fallback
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
