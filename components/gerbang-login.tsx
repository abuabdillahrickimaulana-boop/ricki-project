"use client";

import Link from "next/link";
import { useSyncExternalStore, type ReactNode } from "react";
import { bacaTokenAkses, bacaTokenRefresh } from "@/lib/auth";

function berlangganan() {
  return () => {};
}

function cekToken(): boolean {
  return bacaTokenAkses() !== null || bacaTokenRefresh() !== null;
}

// Gerbang untuk route terproteksi: membungkus bagian halaman yang hanya
// boleh dilihat setelah login. Bungkus sekali di layout, seluruh
// route di bawahnya ikut terlindungi.
export default function GerbangLogin({ children }: { children: ReactNode }) {
  const bolehMasuk = useSyncExternalStore<boolean | null>(berlangganan, cekToken, () => null);

  // Cookie baru bisa dibaca setelah komponen jalan di browser —
  // tampilkan kosong sebentar supaya konten tidak berkedip.
  if (bolehMasuk === null) return null;

  if (!bolehMasuk) {
    return (
      <div className="rounded-lg bg-white p-4 shadow-sm">
        <p className="text-sm text-slate-600">
          Halaman ini khusus yang sudah login. Masuk dulu untuk melihat daftar tugasmu.
        </p>
        <Link href="/login" className="mt-2 inline-block text-sm font-medium text-indigo-600">
          Ke halaman login
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}
