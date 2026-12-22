"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useTodos } from "@/contexts/todo-context";
import Tombol from "@/components/tombol";
import Link from "next/link";
import { bacaNama, keluar } from "@/lib/auth";
import TodoFilter from "./todo-filter";
import TodoForm from "./todo-form";

import TodoCardList from "./todo-card-list";

import { EmptyState, ErrorState, LoadingState } from "@/components/ui/data-state";

const PILIHAN_LIMIT = [5, 10, 20, 50];
const PILIHAN = "rounded-full border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-700";
export default function TodoApp({ temaGelap }: { temaGelap: boolean }) {
  const {
    todos,
    sedangMemuat,
    error,
    q,
    setQ,
    status,
    setStatus,
    page,
    setPage,
    limit,
    setLimit,
    total,
    totalHalaman,
    adaHalamanBerikutnya,
    muatLagi,
    muatUlang,
    tambahTodo,
    ubahSelesai,
    hapusTodo,
    hapusSelesai,
  } = useTodos();
  const [daftarKategori, setDaftarKategori] = useState<string[]>(["Kuliah", "Kerja", "Pribadi"]);
  const [kategori, setKategori] = useState("Kuliah");
  const [kategoriBaru, setKategoriBaru] = useState("");
  const [filterKategori, setFilterKategori] = useState("Semua");

  const [areaGulir, setAreaGulir] = useState<"halaman" | "daftar">("daftar");
  const nama = useSyncExternalStore(
    () => () => {},
    bacaNama,
    () => null,
  );
  const penandaGulir = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const target = penandaGulir.current;
    if (!target || !adaHalamanBerikutnya || sedangMemuat) return;
    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) muatLagi();
      },
      { rootMargin: "160px" },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [adaHalamanBerikutnya, muatLagi, sedangMemuat]);
  const todosTampil = useMemo(() => {
    return todos.filter((todo) => {
      if (filterKategori !== "Semua" && todo.kategori !== filterKategori) return false;
      return true;
    });
  }, [todos, filterKategori]);

  const jumlahSelesai = todos.filter((todo) => todo.selesai).length;
  const belumSelesai = todos.filter((todo) => !todo.selesai).length;
  const kategoriUntukFilter = Array.from(
    new Set([
      ...daftarKategori,
      ...todos.map((todo) => todo.kategori).filter((k): k is string => Boolean(k)),
    ]),
  );
  const tambahKategori = () => {
    const nama = kategoriBaru.trim();
    if (!nama) return;
    if (daftarKategori.some((k) => k.toLowerCase() === nama.toLowerCase())) return;

    setDaftarKategori([...daftarKategori, nama]);
    setKategori(nama);
    setKategoriBaru("");
  };

  const hapusKategori = () => {
    if (filterKategori === "Semua") return;
    if (!confirm(`Hapus kategori "${filterKategori}"?`)) return;
    setDaftarKategori(daftarKategori.filter((k) => k !== filterKategori));
    setFilterKategori("Semua");
    if (kategori === filterKategori) setKategori("Kuliah");
  };

  if (sedangMemuat && todos.length === 0) return <LoadingState label="Memuat daftar tugas..." />;
  if (error) return <ErrorState message={error} saatCobaLagi={muatUlang} />;

  return (
    <section
      className={`flex w-full max-w- flex-col gap-4 rounded-xl p-6 shadow-sm ${
        temaGelap ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-900"
      }`}
    >
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-600">{nama ? `Masuk sebagai ${nama}` : ""}</p>
        <div className="flex items-center gap-3">
          <Link href="/akun" className="text-sm font-medium text-indigo-600 hover:underline">
            Akun
          </Link>
          <Tombol
            varian="netral"
            onClick={async () => {
              await keluar();
              window.location.assign("/");
            }}
          >
            Keluar
          </Tombol>
        </div>
      </div>
      <TodoForm
        saatTambah={tambahTodo}
        daftarKategori={kategoriUntukFilter}
        kategori={kategori}
        saatPilihKategori={setKategori}
        kategoriBaru={kategoriBaru}
        saatUbahKategoriBaru={setKategoriBaru}
        saatTambahKategori={tambahKategori}
      />
      <div className="my-4 flex flex-wrap items-center gap-2">
        <TodoFilter
          pilihan={status}
          saatPilih={(pilihan) => {
            setStatus(pilihan);
            setPage(1);
          }}
        />

        <select
          className={PILIHAN}
          value={filterKategori}
          onChange={(event) => setFilterKategori(event.target.value)}
          aria-label="Filter kategori"
        >
          <option value="Semua">Semua Kategori</option>
          {kategoriUntukFilter.map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>
        <Tombol varian="netral" type="button" onClick={hapusKategori}>
          Hapus Kategori
        </Tombol>
      </div>
      <input
        className="min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm leading- placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
        placeholder="🔍 Cari tugas..."
        value={q}
        onChange={(event) => {
          setQ(event.target.value);
          setPage(1);
        }}
      />
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="m-0 text-sm text-slate-600">Area gulir:</span>
        <Tombol
          type="button"
          varian={areaGulir === "halaman" ? "utama" : "netral"}
          onClick={() => setAreaGulir("halaman")}
          disabled={areaGulir === "halaman"}
        >
          Halaman
        </Tombol>
        <Tombol
          type="button"
          varian={areaGulir === "daftar" ? "utama" : "netral"}
          onClick={() => setAreaGulir("daftar")}
          disabled={areaGulir === "daftar"}
        >
          Daftar
        </Tombol>
        <label className="m-0 text-sm text-slate-600">
          Per halaman{" "}
          <select
            value={limit}
            onChange={(event) => setLimit(Number(event.target.value))}
            className="rounded-md border border-slate-300 bg-white px-2 py-1 text-sm"
          >
            {PILIHAN_LIMIT.map((jumlah) => (
              <option key={jumlah} value={jumlah}>
                {jumlah}
              </option>
            ))}
          </select>
        </label>
      </div>

      {todosTampil.length === 0 ? (
        <EmptyState
          title="Tidak ada tugas yang cocok"
          description="Ubah kata pencarian atau filter status."
        />
      ) : areaGulir === "daftar" ? (
        <div className="max-h-96 overflow-y-auto pr-1">
          <TodoCardList todos={todosTampil} saatDiubah={ubahSelesai} saatDihapus={hapusTodo} />
          <div className="mt-3 flex justify-center" ref={penandaGulir}>
            {sedangMemuat ? (
              <LoadingState label="Memuat tugas berikutnya..." />
            ) : adaHalamanBerikutnya ? (
              <Tombol varian="netral" type="button" onClick={muatLagi}>
                Muat tugas berikutnya
              </Tombol>
            ) : (
              <p className="text-sm text-slate-600">Semua tugas yang cocok sudah ditampilkan.</p>
            )}
          </div>
        </div>
      ) : (
        <>
          <TodoCardList todos={todosTampil} saatDiubah={ubahSelesai} saatDihapus={hapusTodo} />
          <div className="mt-3 flex justify-center" ref={penandaGulir}>
            {sedangMemuat ? (
              <LoadingState label="Memuat tugas berikutnya..." />
            ) : adaHalamanBerikutnya ? (
              <Tombol varian="netral" type="button" onClick={muatLagi}>
                Muat tugas berikutnya
              </Tombol>
            ) : (
              <p className="text-sm text-slate-600">Semua tugas yang cocok sudah ditampilkan.</p>
            )}
          </div>
        </>
      )}
      <p className="text-sm text-slate-600">
        Total {total} tugas • Menampilkan {todos.length} dari {total} tugas • Halaman {page} dari{" "}
        {totalHalaman}
      </p>
      <p className="text-sm text-slate-600">{belumSelesai} tugas belum selesai</p>
      {jumlahSelesai > 0 && (
        <Tombol
          type="button"
          varian="bahaya"
          onClick={() => {
            if (confirm(`Hapus ${jumlahSelesai} tugas yang sudah selesai?`)) hapusSelesai();
          }}
        >
          Hapus Semua Selesai ({jumlahSelesai})
        </Tombol>
      )}
      <p className="text-sm text-slate-600">
        Menampilkan {todos.length} dari {total} tugas • Halaman {page} dari {totalHalaman}
      </p>
      <p className="text-sm text-slate-600">
        Aplikasi ini menggunakan <code>useMemo</code> untuk menghitung daftar yang ditampilkan
        (filter, pencarian, dan kategori) dan <code>useCallback</code> untuk mengirim fungsi{" "}
        <code>tambahTodo</code>, <code>ubahSelesai</code>, <code>hapusTodo</code>,{" "}
        <code>editTodo</code>, <code>duplikatTodo</code>, dan <code>pindahTodo</code> ke komponen
        anak agar tidak melakukan render ulang yang tidak perlu.
      </p>
    </section>
  );
}
