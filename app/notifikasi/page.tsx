'use client'

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { Card, CardContent } from "@/components/ui/card";

type Notifikasi = {
  id: string;
  user_id: string;
  title: string;
  message: string;
  created_at: string;
};

export default function NotifikasiPage() {
  const [notif, setNotif] = useState<Notifikasi[]>([]);

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data }: { data: Notifikasi[] | null } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      setNotif(data || []);

      // Realtime listener
      const channel = supabase
        .channel("realtime-notif-" + user.id)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "notifications",
            filter: `user_id=eq.${user.id}`,
          },
          (payload) => {
            const baru = payload.new as Notifikasi;
            setNotif((prev) => [baru, ...prev]);
          }
        )
        .subscribe();

      return () => supabase.removeChannel(channel);
    };

    load();
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-4">Notifikasi</h1>

      {notif.length === 0 ? (
        <p className="text-neutral-300">Tidak ada notifikasi.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {notif.map((n) => (
            <Card key={n.id} className="bg-neutral-950 border border-neutral-800 shadow-md hover:shadow-lg transition-all">
              <CardContent className="p-4 text-neutral-200">
                <p className="font-semibold text-lg">{n.title}</p>
                <p className="text-gray-400 mt-1">{n.message}</p>
                <p className="text-xs text-gray-500 mt-2">
                  {new Date(n.created_at).toLocaleString()}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
