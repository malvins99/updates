'use client'

import { useState, FormEvent } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'

const ReCAPTCHA = dynamic<any>(() => import('react-google-recaptcha'), { ssr: false })

export default function RegisterPage() {
  const router = useRouter()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [nama, setNama] = useState('')
  const [role, setRole] = useState('siswa')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [recaptchaToken, setRecaptchaToken] = useState<string>('')

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setMessage('')

    if (!recaptchaToken) return setError('Silakan centang reCAPTCHA!')

    const verifyRes = await fetch('/api/verify-recaptcha', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: recaptchaToken }),
    })

    const verifyData = await verifyRes.json()
    if (!verifyData.success) return setError('reCAPTCHA gagal diverifikasi.')

    const { data, error: authError } = await supabase.auth.signUp({ email, password })
    if (authError) {
      setError(
        authError.message.includes('User already registered')
          ? 'Email sudah terdaftar. Silakan login.'
          : `Gagal daftar: ${authError.message}`
      )
      return
    }

    if (!data.user) return setError('Gagal membuat akun. Coba lagi.')

    const userId = data.user.id
    const table = role === 'siswa' ? 'siswa' : 'guru'

    const { error: insertError } = await supabase
      .from(table)
      .insert([{ user_id: userId, nama, email, role }])

    if (insertError) return setError('Auth berhasil, tapi gagal menyimpan data.')

    setMessage('Akun berhasil dibuat! Mengarahkan ke login...')
    setTimeout(() => router.push('/'), 1500)
  }

  return (
    <main className="relative flex justify-center items-center min-h-screen bg-linear-to-br from-white to-orange-50 p-4 overflow-hidden">
      
      {/* Soft Bubble Background */}
      <div className="absolute w-[350px] h-[350px] bg-orange-300/25 rounded-full blur-3xl shadow-[0_0_120px_40px_rgba(255,180,100,0.25)] -top-10 -left-20"></div>
      <div className="absolute w-[300px] h-[300px] bg-orange-200/20 rounded-full blur-2xl shadow-[0_0_90px_35px_rgba(255,200,140,0.25)] bottom-0 right-0"></div>

      {/* Card */}
      <div className="
        relative w-full max-w-md rounded-2xl backdrop-blur-xl px-8 py-10
        bg-linear-to-br from-neutral-100 via-white to-neutral-200
        border border-neutral-300/60
        shadow-[0_8px_35px_rgba(0,0,0,0.08),0_0_25px_10px_rgba(255,255,255,0.4)]
      ">

        {/* Accent */}
        <div className="absolute -top-6 right-6 w-14 h-14 bg-orange-300/30 rounded-full blur-xl shadow-[0_0_35px_15px_rgba(255,170,120,0.3)]"></div>

        <h1 className="
          text-3xl font-extrabold text-center mb-6 tracking-tight
          bg-linear-to-r from-red-400 via-orange-400 to-white
          bg-clip-text text-transparent
        ">
          Daftar Akun
        </h1>

        <form onSubmit={handleRegister} className="space-y-4">
          
          <input
            type="text"
            placeholder="Nama lengkap"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            required
            className="
              w-full px-4 py-3 rounded-lg text-gray-900 placeholder-gray-400
              bg-white/70 border border-neutral-300/60
              focus:ring-2 focus:ring-orange-400 focus:border-orange-400 transition
            "
          />

          <input
            type="email"
            placeholder="Email sekolah"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="
              w-full px-4 py-3 rounded-lg text-gray-900 placeholder-gray-400
              bg-white/70 border border-neutral-300/60
              focus:ring-2 focus:ring-orange-400 focus:border-orange-400 transition
            "
          />

          <input
            type="password"
            placeholder="Kata sandi"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="
              w-full px-4 py-3 rounded-lg text-gray-900 placeholder-gray-400
              bg-white/70 border border-neutral-300/60
              focus:ring-2 focus:ring-orange-400 focus:border-orange-400 transition
            "
          />

          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="
              w-full px-4 py-3 rounded-lg text-gray-900
              bg-white/70 border border-neutral-300/60
              focus:ring-2 focus:ring-orange-400 focus:border-orange-400 transition
            "
          >
            <option value="siswa">Siswa</option>
            <option value="guru">Guru</option>
          </select>

          <ReCAPTCHA
            sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || ''}
            onChange={(t: string | null) => setRecaptchaToken(t || '')}
          />

          {/* Register Button */}
          <button
            type="submit"
            className="
              w-full py-3 rounded-lg text-white font-semibold transition-all
              bg-linear-to-r from-red-400 via-orange-400 to-orange-300
              hover:brightness-110 hover:scale-[1.03]
              shadow-[0_10px_25px_rgba(255,165,100,0.45)]
            "
          >
            Daftar
          </button>

          {/* Back Button */}
          <button
            type="button"
            onClick={() => router.push('/')}
            className="
              w-full py-3 rounded-lg bg-white text-gray-900 font-medium 
              border border-neutral-300/70 hover:scale-105 transition shadow-sm
            "
          >
            Kembali ke Login
          </button>

          {error && <p className="text-red-600 text-center">{error}</p>}
          {message && <p className="text-green-700 text-center">{message}</p>}
        </form>
      </div>
    </main>
  )
}
