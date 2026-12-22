import type { DaftarTodos, FilterTodo, Todo } from "@/types/todo";
import { bacaTokenAkses, segarkan } from "./auth";

// Alamat API untuk latihan ini.
export const API_URL = process.env.NEXT_PUBLIC_API_URL;

async function kirimRequest(
  alamat: string,
  init?: RequestInit,
  sudahCobaLagi = false,
): Promise<Response> {
  let token = bacaTokenAkses();
  if (!token && (await segarkan())) {
    token = bacaTokenAkses();
  }

  const res = await fetch(`${API_URL}${alamat}`, {
    ...init,
    headers: {
      ...init?.headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (res.status === 401 && !sudahCobaLagi && (await segarkan())) {
    return kirimRequest(alamat, init, true);
  }
  if (res.status === 401) {
    throw new Error("Sesi berakhir. Silakan login kembali.");
  }

  if (!res.ok) {
    let pesan = `Request gagal (${res.status})`;
    const data = await res.json().catch(() => null);
    if (data && data.error) {
      pesan = data.error;
    }
    throw new Error(pesan);
  }

  return res;
}
export async function tambahTodo(teks: string): Promise<Todo> {
  const res = await kirimRequest(`/api/todos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ teks }),
  });

  return res.json();
}
export async function editStatusTodo(id: number, selesai: boolean): Promise<Todo> {
  const res = await kirimRequest(`/api/todos/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ selesai }),
  });
  return res.json();
}

export async function editTodo(
  id: number,
  todo: { teks: string; selesai: boolean },
): Promise<Todo> {
  const res = await kirimRequest(`/api/todos/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ teks: todo.teks, selesai: todo.selesai }),
  });
  return res.json();
}

export async function deleteTodo(id: number): Promise<void> {
  await kirimRequest(`/api/todos/${id}`, {
    method: "DELETE",
  });
}

export async function bacaTodos(
  opsi: {
    q?: string;
    status?: FilterTodo;
    page?: number;
    limit?: number;
  } = {},
): Promise<DaftarTodos> {
  const params = new URLSearchParams();
  if (opsi.q) params.set("q", opsi.q);
  if (opsi.status === "belum") params.set("status", "false");
  if (opsi.status === "selesai") params.set("status", "true");
  if (opsi.page) params.set("page", String(opsi.page));
  if (opsi.limit) params.set("limit", String(opsi.limit));

  const res = await kirimRequest(`/api/todos?${params}`);
  return res.json();
}
