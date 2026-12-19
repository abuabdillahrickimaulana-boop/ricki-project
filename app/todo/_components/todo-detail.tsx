"use client";

import { useRouter } from "next/navigation";
import { useTodos } from "@/contexts/todo-context";

const BADGE_PRIORITAS = {
  Tinggi: "bg-rose-100 text-rose-700",
  Sedang: "bg-amber-100 text-amber-700",
  Rendah: "bg-emerald-100 text-emerald-700",
} as const;

export default function TodoDetail({ id }: { id: string }) {
  const router = useRouter();
  const { todos, sedangMemuat, error } = useTodos();
  const todo = todos.find((item) => String(item.id) === id) ?? null;
  const sisaHari = todo?.deadline
    ? Math.ceil(
        (new Date(todo.deadline).getTime() - new Date().setHours(0, 0, 0, 0)) /
          (1000 * 60 * 60 * 24),
      )
    : null;
  return (
    <section>
      <h1 className="mb-5 text-3xl font-bold text-red">Detail tugas</h1>
      <section className="flex flex-col gap-3 rounded-lg bg-white p-4 shadow-sm">
        {sedangMemuat ? (
          <p>Memuat daftar tugas dari server...</p>
        ) : error ? (
          <p>{error}</p>
        ) : todo ? (
          <>
            <h2 className="text-xl font-bold text-slate-900">{todo.teks}</h2>

            <p className="text-slate-900">
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                  BADGE_PRIORITAS[todo.prioritas ?? "Sedang"]
                }`}
              >
                {todo.prioritas}
              </span>
              {"  "}📅 {todo.deadline || "Tanpa deadline"}
            </p>
            {sisaHari !== null && (
              <p className="text-sm text-slate-600">
                {sisaHari < 0
                  ? `⚠ Udah lewat ${Math.abs(sisaHari)} hari!`
                  : sisaHari === 0
                    ? "Deadline hari ini!"
                    : `Sisa ${sisaHari} hari lagi`}
              </p>
            )}
            <p className="text-sm text-slate-600">
              Status: {todo.selesai ? "Selesai" : "Belum selesai"}
            </p>
          </>
        ) : (
          <p>Tugas tidak ditemukan.</p>
        )}
        <button className="mt-5 font-semibold text-teal-800" onClick={() => router.back()}>
          ← Kembali ke daftar
        </button>
      </section>
    </section>
  );
}
