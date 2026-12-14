import type { DaftarTodos, FilterTodo, Todo } from "@/types/todo";

// Alamat API untuk latihan ini.
export const API_URL = process.env.NEXT_PUBLIC_API_URL;

async function kirimRequest(alamat: string, init?: RequestInit): Promise<Response> {
  const res = await fetch(`${API_URL}${alamat}`, init);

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
export async function tambahTodo(owner: string, teks: string): Promise<Todo> {
  const res = await kirimRequest(`/api/todos?owner=${owner}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ teks }),
  });

  return res.json();
}
export async function editStatusTodo(owner: string, id: number, selesai: boolean): Promise<Todo> {
  const res = await kirimRequest(`/api/todos/${id}?owner=${owner}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ selesai }),
  });
  return res.json();
}

export async function editTodo(
  owner: string,
  id: number,
  todo: { teks: string; selesai: boolean },
): Promise<Todo> {
  const res = await kirimRequest(`/api/todos/${id}?owner=${owner}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ teks: todo.teks, selesai: todo.selesai }),
  });
  return res.json();
}

export async function deleteTodo(owner: string, id: number): Promise<void> {
  await kirimRequest(`/api/todos/${id}?owner=${owner}`, {
    method: "DELETE",
  });
}

export async function bacaTodos(
  owner: string,
  opsi: {
    q?: string;
    status?: FilterTodo;
    page?: number;
    limit?: number;
  } = {},
): Promise<DaftarTodos> {
  const params = new URLSearchParams({ owner });
  if (opsi.q) params.set("q", opsi.q);
  if (opsi.status === "belum") params.set("status", "false");
  if (opsi.status === "selesai") params.set("status", "true");
  if (opsi.page) params.set("page", String(opsi.page));
  if (opsi.limit) params.set("limit", String(opsi.limit));

  const res = await kirimRequest(`/api/todos?${params}`);
  return res.json();
}
