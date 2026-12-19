"use client";

import Tombol from "@/components/tombol";
import type { Todo } from "@/types/todo";

export default function TodoTable({
  todos,
  saatDiubah,
  saatDihapus,
}: {
  todos: Todo[];
  saatDiubah: (id: number) => void;
  saatDihapus: (id: number) => void;
}) {
  return (
    <div className="overflow-x-auto rounded-lg bg-white shadow-sm">
      <table className="w-full border-collapse text-left text-sm">
        <caption className="sr-only">Daftar tugas</caption>
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
            <th scope="col" className="px-3 py-2 font-medium">
              Tugas
            </th>
            <th scope="col" className="px-3 py-2 font-medium">
              Status
            </th>
            <th scope="col" className="px-3 py-2 font-medium">
              Aksi
            </th>
          </tr>
        </thead>
        <tbody>
          {todos.map((todo) => (
            <tr key={todo.id} className="border-b border-slate-100 last:border-0">
              <th scope="row" className="px-3 py-2 font-normal">
                <span className="mr-2 text-xs text-slate-500">#{String(todo.id).slice(-4)}</span>
                <span className={todo.selesai ? "text-slate-400 line-through" : "text-slate-900"}>
                  {todo.teks}
                </span>
              </th>
              <td className="px-3 py-2">
                <label className="flex cursor-pointer items-center gap-2 text-slate-700">
                  <input
                    type="checkbox"
                    checked={todo.selesai}
                    onChange={() => saatDiubah(todo.id)}
                    className="h-4 w-4 accent-indigo-600"
                  />
                  {todo.selesai ? "Selesai" : "Belum selesai"}
                </label>
              </td>
              <td className="px-3 py-2">
                <Tombol
                  varian="bahaya"
                  type="button"
                  onClick={() => saatDihapus(todo.id)}
                  aria-label={`Hapus tugas: ${todo.teks}`}
                >
                  Hapus
                </Tombol>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
