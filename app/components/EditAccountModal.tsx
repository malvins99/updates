'use client'

import React, { useEffect, useState, useRef } from 'react'
import { motion } from 'framer-motion'
import QRCode from 'react-qr-code'
import { toPng } from 'html-to-image'
import { supabase } from '@/lib/supabaseClient'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Loader2, Camera, Download } from 'lucide-react'
import { useUser } from '@/app/context/UserContext'

type Role = 'siswa' | 'guru'

type Props = {
  open: boolean
  onClose: () => void
  role: Role
  onProfileUpdated?: () => void
}

export default function EditAccountModal({ open, onClose, role, onProfileUpdated }: Props) {
  const { refreshProfile } = useUser()

  const [loading, setLoading] = useState(false)
  const [userId, setUserId] = useState<string | null>(null)
  const [email, setEmail] = useState('')
  const [nama, setNama] = useState('')
  const [fotoUrl, setFotoUrl] = useState<string | null>(null)
  const [password, setPassword] = useState('')
  const [uploading, setUploading] = useState(false)
  const [fileName, setFileName] = useState<string | null>(null)

  // QR reference for download
  const qrRef = useRef<HTMLDivElement | null>(null)

  const qrValue = typeof window !== 'undefined' && userId 
    ? `${window.location.origin}/profile/${userId}` 
    : ''

  useEffect(() => {
    async function load() {
      const { data: auth } = await supabase.auth.getUser()
      const user = auth?.user
      if (!user) return
      setUserId(user.id)
      setEmail(user.email ?? '')
      await loadProfile(user.id)
    }
    if (open) load()
  }, [open, role])

  async function loadProfile(uid: string) {
    setLoading(true)
    try {
      const table = role === 'siswa' ? 'siswa' : 'guru'
      const { data } = await supabase
        .from(table)
        .select('nama, email, foto')
        .eq('user_id', uid)
        .single()

      if (data) {
        setNama(data.nama ?? '')
        setEmail(data.email ?? email)
        setFotoUrl(data.foto ?? null)
      }
    } finally {
      setLoading(false)
    }
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !userId) return

    setUploading(true)
    const ext = file.name.split('.').pop()
    const filePath = `${userId}/${Date.now()}.${ext}`

    try {
      const { error } = await supabase.storage
        .from('profile_pictures')
        .upload(filePath, file, { cacheControl: '3600', upsert: true })

      if (error) throw error

      const { data: urlData } = supabase.storage.from('profile_pictures').getPublicUrl(filePath)
      setFotoUrl(urlData.publicUrl)
      setFileName(file.name)
    } catch (err) {
      console.error(err)
      alert('Gagal upload foto')
    } finally {
      setUploading(false)
    }
  }

  async function handleSave(e?: React.FormEvent) {
    e?.preventDefault()
    if (!userId) return

    setLoading(true)
    try {
      const payload: any = { nama, email }
      if (fotoUrl) payload.foto = fotoUrl

      const table = role === 'siswa' ? 'siswa' : 'guru'
      const { error } = await supabase.from(table).upsert(
        { user_id: userId, ...payload },
        { onConflict: 'user_id' }
      )
      if (error) throw error

      const updateObj: any = {}
      if (email) updateObj.email = email
      if (password) updateObj.password = password

      if (Object.keys(updateObj).length > 0) {
        await supabase.auth.updateUser(updateObj)
      }

      await refreshProfile()

      alert('Profil berhasil diperbarui')
      onProfileUpdated?.()
      onClose()
    } catch (err) {
      console.error(err)
      alert('Gagal menyimpan profil. Cek console.')
    } finally {
      setLoading(false)
      setPassword('')
    }
  }

  const downloadQR = async () => {
    if (!qrRef.current) return
    const dataUrl = await toPng(qrRef.current)
    const link = document.createElement('a')
    link.download = `QR-${nama || userId}.png`
    link.href = dataUrl
    link.click()
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-4">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-neutral-950 border border-neutral-800 rounded-2xl p-6 w-full max-w-4xl shadow-xl flex gap-6"
      >
        <div className="w-1/3 flex flex-col items-center gap-4">

          {/* FOTO */}
          <div className="w-36 h-36 rounded-full overflow-hidden bg-neutral-800 flex items-center justify-center">
            {fotoUrl ? (
              <img src={fotoUrl} alt="avatar" className="w-full h-full object-cover" />
            ) : (
              <Avatar className="h-36 w-36 bg-neutral-700">
                <AvatarFallback>{email.charAt(0).toUpperCase()}</AvatarFallback>
              </Avatar>
            )}
          </div>

          <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
            <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
            <div className="inline-flex items-center gap-2 px-3 py-2 rounded-md bg-neutral-800 hover:bg-neutral-700">
              <Camera size={16} />
              <span>{uploading ? 'Uploading...' : 'Upload Foto'}</span>
            </div>
          </label>

          {fileName && <div className="text-xs text-gray-400">{fileName}</div>}

          {/* QR CODE */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-md p-4 flex flex-col items-center">
            <p className="text-xs text-gray-400 mb-2">QR Profil</p>

            <div ref={qrRef} id="qr-area" className="bg-white p-2 rounded">
              <QRCode value={qrValue} size={140} />
            </div>

            <button
              onClick={downloadQR}
              className="mt-2 px-3 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-xs flex items-center gap-2"
            >
              <Download size={14} /> Download
            </button>
          </div>
        </div>

        {/* FORM */}
        <form className="w-2/3 flex flex-col" onSubmit={handleSave}>
          <h2 className="text-xl font-bold mb-1 text-white">Edit Akun</h2>

          <div className="mt-4 grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-300">Nama</label>
              <input
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                className="w-full bg-neutral-900 border border-neutral-800 p-2 rounded-md mt-1 text-white"
              />
            </div>

            <div>
              <label className="text-xs text-gray-300">Email</label>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-neutral-900 border border-neutral-800 p-2 rounded-md mt-1 text-white"
              />
            </div>

            <div className="col-span-2">
              <label className="text-xs text-gray-300">Password (optional)</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-neutral-900 border border-neutral-800 p-2 rounded-md mt-1 text-white"
              />
            </div>
          </div>

          <div className="mt-5 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-md bg-gray-700 hover:bg-gray-600 text-sm"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded-md bg-[#03346E] hover:bg-[#022856] text-sm flex items-center gap-2"
            >
              {loading && <Loader2 className="animate-spin" size={16} />}
              Simpan
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}
