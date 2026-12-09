"use client";

import { useTodos } from "@/contexts/todo-context";
import TodoListRhf from "./todo-list-rhf";

export default function TodoRhfPage() {
  const { todos, sedangMemuat, error, editTodo } = useTodos();

  if (sedangMemuat) return <p>Memuat daftar tugas dari server...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div>
      <h1 className="mb-2 text-3xl font-bold text-teal-900">Todo RHF</h1>
      <p className="mb-5 text-zinc-600">Versi React Hook Form + Zod, hanya ada Edit.</p>
      <TodoListRhf todos={todos} saatEdit={editTodo} />
    </div>
  );
}
