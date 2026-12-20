"use client";

import Link from "next/link";
import Lencana from "@/components/lencana";
import Tombol from "@/components/tombol";
import type { Todo } from "@/types/todo";

export default function TodoCardList({
  todos,
  saatDiubah,
  saatDihapus,
}: {
  todos: Todo[];
  saatDiubah: (id: number) => void;
  saatDihapus: (id: number) => void;
}) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2" aria-label="Daftar tugas dalam bentuk kartu">
      {todos.map((todo) => (
        <li key={todo.id} className="flex flex-col gap-3 rounded-lg bg-white p-3 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <Lencana
              varian={todo.selesai ? "selesai" : "belum"}
              teks={todo.selesai ? "Selesai" : "Belum selesai"}
            />
            <span className="text-xs text-slate-500">#{todo.id}</span>
          </div>
          <Link
            href={`/todo/${todo.id}`}
            className={`text-sm font-medium ${
              todo.selesai ? "text-slate-400 line-through" : "text-slate-900"
            }`}
          >
            {todo.teks}
          </Link>
          <div className="flex items-center justify-between gap-3">
            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={todo.selesai}
                onChange={() => saatDiubah(todo.id)}
                className="h-4 w-4 accent-emerald-600"
              />
              {todo.selesai ? "Tandai belum selesai" : "Tandai selesai"}
            </label>
            <Tombol
              varian="bahaya"
              type="button"
              onClick={() => saatDihapus(todo.id)}
              aria-label={`Hapus tugas: ${todo.teks}`}
            >
              Hapus
            </Tombol>
          </div>
        </li>
      ))}
    </ul>
  );
}
