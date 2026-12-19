"use client";

import { useState } from "react";
import DaftarTugas from "./daftar-tugas";
import FormTambahTugas from "./form-tambah-tugas";

export default function TodoDesain() {
  const [daftar, setDaftar] = useState([
    { teks: "Belajar fetch", selesai: false },
    { teks: "Rapikan tampilan", selesai: true },
  ]);

  return (
    <div className="flex h- w-full max-w- flex-col gap-4 rounded-xl bg-slate-100 p-6">
      <FormTambahTugas
        saatTambah={(teksBaru) => setDaftar([...daftar, { teks: teksBaru, selesai: false }])}
      />
      <DaftarTugas daftar={daftar} />
    </div>
  );
}
