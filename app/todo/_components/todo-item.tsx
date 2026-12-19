"use client";

import Link from "next/link";
import { memo, useState } from "react";
import Tombol from "@/components/tombol";
import Lencana from "@/components/lencana";
import type { Todo } from "@/types/todo";

const INPUT =
  "min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm leading-[19px] placeholder:text-slate-400 disabled:opacity-50";
const BADGE_PRIORITAS = {
  Tinggi: "bg-rose-100 text-rose-700",
  Sedang: "bg-amber-100 text-amber-700",
  Rendah: "bg-emerald-100 text-emerald-700",
} as const;

function TodoItem({
  todo,
  saatDicentang,
  saatDihapus,
  saatDiedit,
  saatDiduplikat,
  saatDipindah,
}: {
  todo: Todo;
  saatDicentang: (id: number) => Promise<void>;
  saatDihapus: (id: number) => Promise<void>;
  saatDiedit: (
    id: number,
    teksBaru: string,
    prioritasBaru: "Tinggi" | "Sedang" | "Rendah",
    deadlineBaru: string,
    kategoriBaru: string,
  ) => Promise<void>;
  saatDiduplikat: (id: number) => void;
  saatDipindah: (idDari: number, idTujuan: number) => void;
}) {
  const [sedangEdit, setSedangEdit] = useState(false);
  const [teksEdit, setTeksEdit] = useState(todo.teks);
  const [prioritasEdit, setPrioritasEdit] = useState<"Tinggi" | "Sedang" | "Rendah">(
    todo.prioritas ?? "Sedang",
  );
  const [deadlineEdit, setDeadlineEdit] = useState(todo.deadline);
  const [kategoriEdit, setKategoriEdit] = useState(todo.kategori);
  const [error, setError] = useState<string | null>(null);
  const [sedangProses, setSedangProses] = useState(false);

  function mulaiEdit() {
    setTeksEdit(todo.teks);
    setPrioritasEdit(todo.prioritas ?? "Sedang");
    setDeadlineEdit(todo.deadline);
    setKategoriEdit(todo.kategori);
    setSedangEdit(true);
  }

  async function simpanEdit() {
    if (!teksEdit.trim()) return;
    setSedangProses(true);
    setError(null);
    try {
      await saatDiedit(
        todo.id,
        teksEdit.trim(),
        prioritasEdit,
        deadlineEdit ?? "",
        kategoriEdit ?? "",
      );
      setSedangEdit(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan edit.");
    } finally {
      setSedangProses(false);
    }
  }

  async function handleCentang() {
    setSedangProses(true);
    setError(null);
    try {
      await saatDicentang(todo.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengubah status.");
    } finally {
      setSedangProses(false);
    }
  }

  async function handleHapus() {
    setSedangProses(true);
    setError(null);
    try {
      await saatDihapus(todo.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus Todo.");
    } finally {
      setSedangProses(false);
    }
  }

  if (sedangEdit) {
    return (
      <li className="flex flex-col items-stretch gap-2 rounded-lg bg-white p-3 shadow-sm">
        <input
          className={INPUT}
          value={teksEdit}
          onChange={(e) => setTeksEdit(e.target.value)}
          placeholder="Tugas baru..."
          autoFocus
        />
        <div className="flex gap-2">
          <select
            className={INPUT}
            value={prioritasEdit}
            onChange={(e) => setPrioritasEdit(e.target.value as "Tinggi" | "Sedang" | "Rendah")}
          >
            <option value="Tinggi">Prioritas Tinggi</option>
            <option value="Sedang">Prioritas Sedang</option>
            <option value="Rendah">Prioritas Rendah</option>
          </select>
          <input
            className={INPUT}
            type="date"
            value={deadlineEdit}
            onChange={(e) => setDeadlineEdit(e.target.value)}
          />
        </div>
        <input
          className={INPUT}
          value={kategoriEdit}
          onChange={(e) => setKategoriEdit(e.target.value)}
          placeholder="Kategori"
        />
        <div className="flex gap-2">
          <Tombol varian="utama" type="button" onClick={simpanEdit} disabled={sedangProses}>
            {sedangProses ? "Menyimpan..." : "Simpan"}
          </Tombol>
          <Tombol varian="netral" type="button" onClick={() => setSedangEdit(false)}>
            Batal
          </Tombol>
        </div>
      </li>
    );
  }

  return (
    <li
      className="flex w-full items-center gap-3 rounded-lg bg-white p-3 shadow-sm"
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", String(todo.id));
      }}
      onDragOver={(e) => {
        e.preventDefault();
      }}
      onDrop={(e) => {
        e.preventDefault();
        const idDari = Number(e.dataTransfer.getData("text/plain"));
        if (idDari) saatDipindah(idDari, todo.id);
      }}
      style={{ cursor: "grab" }}
    >
      <input
        type="checkbox"
        checked={todo.selesai}
        onChange={handleCentang}
        disabled={sedangProses}
        aria-label={`Tandai ${todo.teks} selesai`}
        className="h-4 w-4 accent-emerald-600"
      />
      <Link
        className={`min-w-0 flex-1 text-sm ${
          todo.selesai ? "text-slate-400 line-through" : "text-slate-900"
        }`}
        href={`/todo/${todo.id}`}
      >
        {todo.teks}
      </Link>
      <Lencana
        varian={todo.selesai ? "selesai" : "belum"}
        teks={todo.selesai ? "Selesai" : "Belum"}
      />
      <span
        className={`rounded-full px-2 py-0.5 text-xs font-medium ${BADGE_PRIORITAS[todo.prioritas ?? "Sedang"]}`}
      >
        {todo.prioritas ?? "Sedang"}
      </span>
      {todo.deadline ? <span className="text-xs text-slate-500">{todo.deadline}</span> : null}
      <Tombol varian="netral" type="button" onClick={mulaiEdit}>
        Edit
      </Tombol>
      <Tombol varian="netral" type="button" onClick={() => saatDiduplikat(todo.id)}>
        Duplikat
      </Tombol>
      <Tombol
        varian="bahaya"
        type="button"
        onClick={handleHapus}
        disabled={sedangProses}
        aria-label={`Hapus tugas: ${todo.teks}`}
      >
        Hapus
      </Tombol>
      {error ? <span className="text-xs text-rose-600">{error}</span> : null}
    </li>
  );
}

export default memo(TodoItem);
