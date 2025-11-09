'use client'

import { useState, FormEvent } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { useRouter } from 'next/navigation'

export default function RegisterPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [nama, setNama] = useState('')
  const [role, setRole] = useState('siswa')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setMessage('')

    // 🔍 1️⃣ Daftar user di Supabase Auth
    const { data, error: authError } = await supabase.auth.signUp({
      email,
      password,
    })

    if (authError) {
      if (authError.message.includes('User already registered')) {
        setError('Email sudah terdaftar. Silakan login menggunakan akun tersebut.')
      } else {
        setError(`Gagal daftar: ${authError.message}`)
      }
      return
    }

    // 🔐 Jika user berhasil dibuat
    const user = data.user
    if (!user) {
      setError('Gagal membuat akun. Coba lagi.')
      return
    }

    const userId = user.id

    // 🧾 2️⃣ Insert ke tabel sesuai role
    let insertError = null

    if (role === 'siswa') {
      const { error } = await supabase
        .from('siswa')
        .insert([{ user_id: userId, nama, email, role }])
      insertError = error
    } else if (role === 'guru') {
      const { error } = await supabase
        .from('guru')
        .insert([{ user_id: userId, nama, email, role }])
      insertError = error
    }

    if (insertError) {
      console.error('Insert Error:', insertError)
      setError('Akun Auth berhasil dibuat, tapi gagal disimpan di tabel.')
      return
    }

    // ✅ 3️⃣ Jika berhasil
    setMessage('Akun berhasil dibuat! Silakan login.')
    setTimeout(() => router.push('/'), 1500)
  }

  return (
    <main className="flex flex-col items-center justify-center h-screen bg-black text-white">
      <h1 className="text-2xl mb-4">Daftar Akun PKL</h1>

      <form onSubmit={handleRegister} className="flex flex-col w-64">
        <input
          type="text"
          placeholder="Nama lengkap"
          value={nama}
          onChange={(e) => setNama(e.target.value)}
          className="mb-3 p-2 rounded"
          required
        />

        <input
          type="email"
          placeholder="Email sekolah"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mb-3 p-2 rounded"
          required
        />

        <input
          type="password"
          placeholder="Kata sandi"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mb-3 p-2  rounded"
          required
        />

        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="mb-4 p-2 rounded"
        >
          <option value="siswa">Siswa</option>
          <option value="guru">Guru</option>
        </select>

        <button
          className="bg-blue-600 p-2 font-semibold rounded hover:bg-blue-700"
          type="submit"
        >
          Daftar
        </button>

        <button
          type="button"
          onClick={() => router.push('/')}
          className="mt-3 bg-gray-700 p-2 rounded hover:bg-gray-800"
        >
          Kembali ke Login
        </button>

        {error && <p className="text-red-400 mt-2">{error}</p>}
        {message && <p className="text-green-400 mt-2">{message}</p>}
      </form>
    </main>
  )
}
