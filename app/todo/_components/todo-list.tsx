"use client";

import { memo } from "react";
import type { Todo } from "@/types/todo";
import TodoItem from "./todo-item";

function TodoList({
  todos,
  saatDicentang,
  saatDihapus,
  saatDiedit,
  saatDiduplikat,
  saatDipindah,
}: {
  todos: Todo[];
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
  if (todos.length === 0) {
    return (
      <p className="text-sm text-slate-600">
        Belum ada tugas di pilihan ini. Tambahkan tugas baru.
      </p>
    );
  }

  return (
    <ul className="flex w-full flex-col gap-3">
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          saatDicentang={saatDicentang}
          saatDihapus={saatDihapus}
          saatDiedit={saatDiedit}
          saatDiduplikat={saatDiduplikat}
          saatDipindah={saatDipindah}
        />
      ))}
    </ul>
  );
}

export default memo(TodoList);
