"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import Tombol from "@/components/tombol";
import { schemaTodo, type DataTodo } from "@/lib/schema-todo";

type TodoFormProps = {
  saatTambah: (
    teks: string,
    prioritas: "Tinggi" | "Sedang" | "Rendah",
    deadline: string,
    kategori: string,
  ) => Promise<void>;
  daftarKategori: string[];
  kategori: string;
  saatPilihKategori: (kategori: string) => void;
  kategoriBaru: string;
  saatUbahKategoriBaru: (nilai: string) => void;
  saatTambahKategori: () => void;
};
type TodoFormValues = DataTodo;

const INPUT =
  "min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm leading- [19px] placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none disabled:opacity-50";
export default function TodoForm({
  saatTambah,
  daftarKategori,
  kategori,
  saatPilihKategori,
  kategoriBaru,
  saatUbahKategoriBaru,
  saatTambahKategori,
}: TodoFormProps) {
  const [prioritas, setPrioritas] = useState<"Tinggi" | "Sedang" | "Rendah">("Sedang");
  const [deadline, setDeadline] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<TodoFormValues>({
    resolver: zodResolver(schemaTodo),
    defaultValues: { teks: "" },
  });

  async function kirim(data: TodoFormValues) {
    try {
      await saatTambah(data.teks.trim(), prioritas, deadline, kategori);
      reset();
      setPrioritas("Sedang");
      setDeadline("");
    } catch (error) {
      setError("root.server", {
        type: "server",
        message: error instanceof Error ? error.message : "Gagal menyimpan Todo.",
      });
    }
  }

  return (
    <form className="flex flex-col gap-3" onSubmit={handleSubmit(kirim)} noValidate>
      <div className="flex h-11 flex-col">
        <input
          className={INPUT}
          {...register("teks")}
          placeholder="Tugas baru..."
          aria-label="Tugas baru"
          aria-invalid={Boolean(errors.teks)}
          aria-describedby={errors.teks ? "teks-error" : undefined}
          disabled={isSubmitting}
        />
        {errors.teks && (
          <p id="teks-error" role="alert" className="text-[0.85rem] text-red-600">
            {errors.teks.message}
          </p>
        )}
      </div>

      <div className="flex items-end gap-2">
        <select
          className={`${INPUT} h-11`}
          value={kategori}
          onChange={(event) => saatPilihKategori(event.target.value)}
          aria-label="Kategori"
        >
          {daftarKategori.map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>

        <div className="flex flex-1 flex-col gap-1">
          <p className="m-0 text-sm text-slate-600">Tambah kategori lain:</p>
          <div className="flex items-center gap-2">
            <input
              className={INPUT}
              value={kategoriBaru}
              onChange={(event) => saatUbahKategoriBaru(event.target.value)}
              placeholder="Organisasi"
              aria-label="Kategori baru"
            />
            <Tombol type="button" varian="netral" onClick={saatTambahKategori}>
              + Kategori
            </Tombol>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <select
          className={`${INPUT} h-11`}
          value={prioritas}
          onChange={(event) => setPrioritas(event.target.value as "Tinggi" | "Sedang" | "Rendah")}
          aria-label="Prioritas"
        >
          <option value="Tinggi">Prioritas Tinggi</option>
          <option value="Sedang">Prioritas Sedang</option>
          <option value="Rendah">Prioritas Rendah</option>
        </select>

        <input
          className={`${INPUT} h-11 w-40 flex-none`}
          type="date"
          value={deadline}
          onChange={(event) => setDeadline(event.target.value)}
          aria-label="Tanggal batas"
        />
        <Tombol type="submit" varian="utama" disabled={isSubmitting}>
          {isSubmitting ? "Menyimpan..." : "+ Tugas"}
        </Tombol>
      </div>
      {errors.root?.server && (
        <p role="alert" className="text-[0.85rem] text-red-600">
          {errors.root.server.message}
        </p>
      )}
    </form>
  );
}
