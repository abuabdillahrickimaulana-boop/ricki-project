"use client";

import { useState } from "react";
import InputTugas from "./input-tugas";
import Tombol from "./tombol";

export default function FormTambahTugas({ saatTambah }: { saatTambah: (teks: string) => void }) {
  const [teks, setTeks] = useState("");

  return (
    <form
      className="flex w-full items-center gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (!teks.trim()) return;
        saatTambah(teks.trim());
        setTeks("");
      }}
    >
      <InputTugas value={teks} onChange={setTeks} />
      <Tombol varian="utama" type="submit">
        Tambah
      </Tombol>
    </form>
  );
}
