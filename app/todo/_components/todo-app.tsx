"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useTodos } from "@/contexts/todo-context";
import styles from "@/styles/todo.module.css";
import TodoFilter from "./todo-filter";
import TodoForm from "./todo-form";

import TodoCardList from "./todo-card-list";

import { EmptyState, ErrorState, LoadingState } from "@/components/ui/data-state";

const PILIHAN_LIMIT = [5, 10, 20, 50];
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
    <div className={[styles.card, temaGelap ? styles.gelap : styles.terang].join(" ")}>
      <TodoForm
        saatTambah={tambahTodo}
        daftarKategori={kategoriUntukFilter}
        kategori={kategori}
        saatPilihKategori={setKategori}
        kategoriBaru={kategoriBaru}
        saatUbahKategoriBaru={setKategoriBaru}
        saatTambahKategori={tambahKategori}
      />
      <div
        style={{
          display: "flex",
          gap: "0.5rem",
          alignItems: "center",
          flexWrap: "wrap",
          marginTop: "1rem",
          marginBottom: "1rem",
        }}
      >
        <TodoFilter
          pilihan={status}
          saatPilih={(pilihan) => {
            setStatus(pilihan);
            setPage(1);
          }}
        />

        <select
          className={styles.filter}
          style={{
            height: "40px",
            padding: "0 14px",
            fontSize: "14px",
            borderRadius: "999px",
            boxSizing: "border-box",
          }}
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
        <button
          type="button"
          onClick={hapusKategori}
          style={{
            height: "40px",
            padding: "0 14px",
            fontSize: "14px",
            borderRadius: "999px",
            boxSizing: "border-box",
          }}
        >
          Hapus Kategori
        </button>
      </div>
      <input
        className={styles.search}
        placeholder="🔍 Cari tugas..."
        value={q}
        onChange={(event) => {
          setQ(event.target.value);
          setPage(1);
        }}
      />
      <div
        style={{
          display: "flex",
          gap: "0.5rem",
          alignItems: "center",
          flexWrap: "wrap",
          marginTop: "1rem",
        }}
      >
        <span className={styles.note} style={{ margin: 0 }}>
          Area gulir:
        </span>
        <button
          type="button"
          onClick={() => setAreaGulir("halaman")}
          disabled={areaGulir === "halaman"}
        >
          Halaman
        </button>
        <button
          type="button"
          onClick={() => setAreaGulir("daftar")}
          disabled={areaGulir === "daftar"}
        >
          Daftar
        </button>
        <label className={styles.note} style={{ margin: 0 }}>
          Per halaman{" "}
          <select value={limit} onChange={(event) => setLimit(Number(event.target.value))}>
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
        <div className={styles.scrollArea}>
          <TodoCardList todos={todosTampil} saatDiubah={ubahSelesai} saatDihapus={hapusTodo} />
          <div className={styles.infiniteArea} ref={penandaGulir}>
            {sedangMemuat ? (
              <LoadingState label="Memuat tugas berikutnya..." />
            ) : adaHalamanBerikutnya ? (
              <button className={styles.secondaryButton} type="button" onClick={muatLagi}>
                Muat tugas berikutnya
              </button>
            ) : (
              <p className={styles.note}>Semua tugas yang cocok sudah ditampilkan.</p>
            )}
          </div>
        </div>
      ) : (
        <>
          <TodoCardList todos={todosTampil} saatDiubah={ubahSelesai} saatDihapus={hapusTodo} />
          <div className={styles.infiniteArea} ref={penandaGulir}>
            {sedangMemuat ? (
              <LoadingState label="Memuat tugas berikutnya..." />
            ) : adaHalamanBerikutnya ? (
              <button className={styles.secondaryButton} type="button" onClick={muatLagi}>
                Muat tugas berikutnya
              </button>
            ) : (
              <p className={styles.note}>Semua tugas yang cocok sudah ditampilkan.</p>
            )}
          </div>
        </>
      )}
      <p className={styles.note}>
        Total {total} tugas • Menampilkan {todos.length} dari {total} tugas • Halaman {page} dari{" "}
        {totalHalaman}
      </p>
      {jumlahSelesai > 0 && (
        <button
          type="button"
          onClick={() => {
            if (confirm(`Hapus ${jumlahSelesai} tugas yang sudah selesai?`)) hapusSelesai();
          }}
          style={{
            height: "40px",
            padding: "0 14px",
            fontSize: "14px",
            borderRadius: "999px",
            boxSizing: "border-box",
            marginTop: "1rem",
            cursor: "pointer",
          }}
        >
          Hapus Semua Selesai ({jumlahSelesai})
        </button>
      )}
      <p className={styles.note}>
        Menampilkan {todos.length} dari {total} tugas • Halaman {page} dari {totalHalaman}
      </p>
      <p className={styles.note}>
        Aplikasi ini menggunakan <code>useMemo</code> untuk menghitung daftar yang ditampilkan
        (filter, pencarian, dan kategori) dan <code>useCallback</code> untuk mengirim fungsi{" "}
        <code>tambahTodo</code>, <code>ubahSelesai</code>, <code>hapusTodo</code>,{" "}
        <code>editTodo</code>, <code>duplikatTodo</code>, dan <code>pindahTodo</code> ke komponen
        anak agar tidak melakukan render ulang yang tidak perlu.
      </p>
    </div>
  );
}
