// app/api/verify-recaptcha/route.ts
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  try {
    const { token } = await req.json()
    const secret = process.env.RECAPTCHA_SECRET_KEY

    if (!token) {
      return NextResponse.json({ success: false, message: 'Token reCAPTCHA tidak ada' })
    }

    // Verifikasi token ke Google
    const res = await fetch(
      `https://www.google.com/recaptcha/api/siteverify?secret=${secret}&response=${token}`,
      { method: 'POST' }
    )
    const data = await res.json()

    return NextResponse.json({ success: data.success })
  } catch (err) {
    return NextResponse.json({ success: false, message: 'Terjadi kesalahan server' })
  }
}
