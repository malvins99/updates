'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { useRouter } from 'next/navigation'

export default function ResetPasswordPage() {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault()

    const { error } = await supabase.auth.updateUser({ password })

    if (error) {
      alert(error.message)
      return
    }

    setMessage('Password berhasil diubah!')
    setTimeout(() => router.push('/'), 1500)
  }

  return (
    <main className="flex flex-col items-center justify-center h-screen bg-black text-white">
      <h1 className="text-2xl mb-4">Reset Password</h1>

      <form onSubmit={handleReset} className="flex flex-col w-64">
        <input
          type="password"
          placeholder="Password baru"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mb-3 p-2 rounded"
          required
        />

        <button
          className="bg-green-600 p-2 font-semibold rounded hover:bg-green-700"
          type="submit"
        >
          Simpan Password
        </button>

        {message && <p className="text-green-400 mt-2">{message}</p>}
      </form>
    </main>
  )
}
