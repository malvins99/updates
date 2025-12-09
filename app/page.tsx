'use client'

import { useState, FormEvent } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'

const ReCAPTCHA = dynamic<any>(() => import('react-google-recaptcha'), { ssr: false })

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [recaptchaToken, setRecaptchaToken] = useState<string>('')

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setInfo(null)

    if (!recaptchaToken) {
      setError('Silakan centang reCAPTCHA!')
      return
    }

    const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (loginError || !loginData.user) {
      setError('Email atau password salah!')
      return
    }

    router.push('/dashboard')
  }

  const handleGoogleLogin = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: "http://localhost:3000/dashboard" }
    })
    if (error) setError("Login Google gagal!")
  }

  return (
    <main className="relative flex justify-center items-center min-h-screen bg-gradient-to-br from-white to-orange-50 overflow-hidden p-4">

      {/* Bubbles Background */}
      <div className="absolute w-[350px] h-[350px] bg-orange-300/25 rounded-full blur-3xl shadow-[0_0_120px_40px_rgba(255,180,100,0.25)] -top-10 -left-20"></div>
      <div className="absolute w-[300px] h-[300px] bg-orange-200/20 rounded-full blur-2xl shadow-[0_0_90px_35px_rgba(255,200,140,0.25)] bottom-0 right-0"></div>

      {/* PREMIUM GRADIENT CARD */}
      <div className="
        relative w-full max-w-md rounded-2xl backdrop-blur-xl px-8 py-10
        bg-gradient-to-br from-neutral-100 via-white to-neutral-200
        border border-neutral-300/60
        shadow-[0_8px_35px_rgba(0,0,0,0.08),0_0_25px_10px_rgba(255,255,255,0.35)]
      ">

        {/* Bubble Accent */}
        <div className="absolute -top-6 right-6 w-14 h-14 bg-orange-300/30 rounded-full blur-xl shadow-[0_0_35px_15px_rgba(255,170,120,0.3)]"></div>

        {/* TITLE GRADIENT */}
        <h1 className="
          text-3xl font-extrabold text-center mb-6 tracking-tight
          bg-gradient-to-r from-red-400 via-orange-400 to-white 
          bg-clip-text text-transparent
        ">
          Selamat Datang!
        </h1>

        <form onSubmit={handleLogin} className="space-y-4">

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="
              w-full px-4 py-3 rounded-lg text-gray-900 placeholder-gray-400
              bg-white/70 border border-neutral-300/60
              focus:ring-2 focus:ring-orange-400 focus:border-orange-400
              transition-all
            "
          />

          <input
            type="password"
            placeholder="Kata Sandi"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="
              w-full px-4 py-3 rounded-lg text-gray-900 placeholder-gray-400
              bg-white/70 border border-neutral-300/60
              focus:ring-2 focus:ring-orange-400 focus:border-orange-400
              transition-all
            "
          />

          <button
            type="button"
            onClick={() => alert("Reset password logic here")}
            className="text-sm text-orange-600 hover:underline"
          >
            Lupa password?
          </button>

          <ReCAPTCHA
            sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || ''}
            onChange={(token: string | null) => setRecaptchaToken(token || '')}
            className="mb-2"
          />

          {/* LOGIN BUTTON */}
          <button
            type="submit"
            className="
              w-full py-3 rounded-lg text-white font-semibold transition-all
              bg-gradient-to-r from-red-400 via-orange-400 to-orange-300
              hover:brightness-110 hover:scale-[1.03]
              shadow-[0_10px_25px_rgba(255,165,100,0.45)]
            "
          >
            Masuk
          </button>

          {error && <p className="text-red-600 text-center">{error}</p>}
          {info && <p className="text-green-700 text-center">{info}</p>}
        </form>

        {/* GOOGLE LOGIN */}
        <button
          onClick={handleGoogleLogin}
          className="
            w-full py-3 mt-4 rounded-lg bg-white text-gray-900 font-semibold 
            shadow-md hover:scale-105 transition border border-neutral-300/70
          "
        >
          Login dengan Google
        </button>

        <p className="text-center text-gray-600 mt-4">
          Belum punya akun?{' '}
          <button onClick={() => router.push('/register')} className="text-orange-600 font-semibold hover:underline">
            Daftar
          </button>
        </p>
      </div>
    </main>
  )
}
