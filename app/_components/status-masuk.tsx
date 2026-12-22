"use client";

import { useSyncExternalStore } from "react";
import { bacaNama } from "@/lib/auth";

function berlangganan() {
  return () => {};
}

// Komponen kecil untuk halaman publik: menampilkan siapa yang sedang
// masuk — membaca nama dari cookie, sama seperti GerbangLogin.
export default function StatusMasuk() {
  const nama = useSyncExternalStore(berlangganan, bacaNama, () => null);

  return (
    <p className="text-sm text-slate-600">
      {nama ? `Masuk sebagai ${nama}.` : "Kamu belum masuk."}
    </p>
  );
}
