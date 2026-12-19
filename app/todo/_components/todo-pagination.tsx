"use client";

import Tombol from "@/components/tombol";

export default function TodoPagination({
  page,
  totalHalaman,
  total,
  saatPindah,
}: {
  page: number;
  totalHalaman: number;
  total: number;
  saatPindah: (page: number) => void;
}) {
  return (
    <nav
      className="flex items-center justify-between gap-3"
      aria-label="Navigasi halaman daftar tugas"
    >
      <Tombol
        varian="netral"
        type="button"
        disabled={page <= 1}
        onClick={() => saatPindah(page - 1)}
      >
        Sebelumnya
      </Tombol>
      <p className="text-sm text-slate-600" aria-live="polite">
        Halaman {page} dari {totalHalaman} · {total} tugas cocok
      </p>
      <Tombol
        varian="netral"
        type="button"
        disabled={page >= totalHalaman}
        onClick={() => saatPindah(page + 1)}
      >
        Berikutnya
      </Tombol>
    </nav>
  );
}
