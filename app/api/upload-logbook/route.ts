import { NextRequest, NextResponse } from 'next/server'
import sharp from 'sharp'
import { createClient } from '@supabase/supabase-js'

// Inisialisasi Supabase
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY! // gunakan service role untuk upload server-side
)

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const file = formData.get('file') as File

    if (!file) return NextResponse.json({ error: 'File tidak ada' }, { status: 400 })

    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    // Generate nama file unik
    const timestamp = Date.now()
    const fileName = `logbook-${timestamp}.webp`
    const thumbName = `logbook-thumb-${timestamp}.webp`

    // Kompres & simpan file asli ke Supabase
    const originalBuffer = await sharp(buffer)
      .webp({ quality: 80 })
      .toBuffer()

    const { error: origErr } = await supabase.storage
      .from('logbook-images')
      .upload(fileName, originalBuffer, {
        contentType: 'image/webp',
        upsert: false
      })

    if (origErr) throw origErr

    // Generate thumbnail 200x200
    const thumbBuffer = await sharp(buffer)
      .resize(200, 200, { fit: 'cover' })
      .webp({ quality: 60 })
      .toBuffer()

    const { error: thumbErr } = await supabase.storage
      .from('logbook-images')
      .upload(thumbName, thumbBuffer, {
        contentType: 'image/webp',
        upsert: false
      })

    if (thumbErr) throw thumbErr

    // Ambil URL publik
    const originalUrl = supabase.storage.from('logbook-images').getPublicUrl(fileName).data.publicUrl
    const thumbUrl = supabase.storage.from('logbook-images').getPublicUrl(thumbName).data.publicUrl

    return NextResponse.json({ originalUrl, thumbUrl })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Upload gagal' }, { status: 500 })
  }
}
