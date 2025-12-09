"use client";

import React, { useEffect, useState, use } from "react";
import { supabase } from "@/lib/supabaseClient";
import { Loader2 } from "lucide-react";

export default function ProfileDetail({ params }: { params: Promise<{ id: string }> }) {
  // ⛔ params.id tidak bisa langsung
  // ✅ Harus pakai React.use()
  const { id } = use(params);
  const userId = id;

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadUser() {
      if (!userId) return;

      setLoading(true);

      // Cari di tabel siswa
      const { data: siswa } = await supabase
        .from("siswa")
        .select("*")
        .eq("user_id", userId)
        .single();

      if (siswa) {
        setData({ ...siswa, role: "siswa" });
        setLoading(false);
        return;
      }

      // Jika tidak ditemukan, cari di guru
      const { data: guru } = await supabase
        .from("guru")
        .select("*")
        .eq("user_id", userId)
        .single();

      if (guru) {
        setData({ ...guru, role: "guru" });
      }

      setLoading(false);
    }

    loadUser();
  }, [userId]);

  if (loading)
    return (
      <div className="flex justify-center items-center h-screen text-white">
        <Loader2 className="animate-spin" />
        <span className="ml-2">Loading...</span>
      </div>
    );

  if (!data)
    return (
      <div className="flex justify-center items-center h-screen text-red-400 text-center">
        ❌ Data tidak ditemukan atau user belum melengkapi profil.
      </div>
    );

  return (
    <div className="max-w-md mx-auto mt-10 bg-neutral-900 border border-neutral-800 text-white rounded-xl p-6 shadow-lg space-y-4">
      <h1 className="text-2xl font-bold text-center">📌 Detail Profil</h1>

      {/* Foto Profil */}
      <div className="text-center">
        {data.foto ? (
          <img
            src={data.foto}
            alt="Foto Profil"
            className="w-32 h-32 mx-auto rounded-full object-cover border border-neutral-700"
          />
        ) : (
          <div className="w-32 h-32 mx-auto bg-neutral-700 rounded-full flex items-center justify-center text-3xl">
            {data.nama?.charAt(0).toUpperCase()}
          </div>
        )}
      </div>

      {/* Informasi */}
      <div className="space-y-2 text-center">
        <p><strong>Nama:</strong> {data.nama}</p>
        <p><strong>Email:</strong> {data.email}</p>
        <p><strong>Role:</strong> {data.role}</p>
      </div>
    </div>
  );
}
