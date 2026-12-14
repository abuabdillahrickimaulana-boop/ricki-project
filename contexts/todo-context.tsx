"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import * as api from "@/lib/todo-api";
import { debounce } from "@/lib/debounce";
import type { FilterTodo, Todo } from "@/types/todo";

const OWNER = "ricki";
let requestMode: "replace" | "append" = "replace";
let sedangMuatLagi = false;
let requestNumber = 0;

type TodoContextValue = {
  todos: Todo[];
  sedangMemuat: boolean;
  error: string | null;
  q: string;
  setQ: (q: string) => void;
  status: FilterTodo;
  setStatus: (status: FilterTodo) => void;
  page: number;
  setPage: (page: number) => void;
  limit: number;
  setLimit: (limit: number) => void;
  total: number;
  totalHalaman: number;
  adaHalamanBerikutnya: boolean;
  muatLagi: () => void;
  muatUlang: () => void;
  tambahTodo: (
    teks: string,
    prioritas: "Tinggi" | "Sedang" | "Rendah",
    deadline: string,
    kategori: string,
  ) => Promise<void>;
  ubahSelesai: (id: number) => Promise<void>;
  hapusTodo: (id: number) => Promise<void>;
  editTodo: (
    id: number,
    teksBaru: string,
    prioritasBaru?: "Tinggi" | "Sedang" | "Rendah",
    deadlineBaru?: string,
    kategoriBaru?: string,
  ) => Promise<void>;
  hapusSelesai: () => void;
  duplikatTodo: (id: number) => void;
  pindahTodo: (idDari: number, idTujuan: number) => void;
};

const TodoContext = createContext<TodoContextValue | null>(null);

export function TodoProvider({ children }: { children: ReactNode }) {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [q, setQState] = useState("");
  const [status, setStatusState] = useState<FilterTodo>("semua");
  const [page, setPage] = useState(1);
  const [limit, setLimitState] = useState(5);

  const setQ = useCallback((qBaru: string) => {
    requestMode = "replace";
    setQState(qBaru);
    setPage(1);
  }, []);

  const setStatus = useCallback((statusBaru: FilterTodo) => {
    requestMode = "replace";
    setStatusState(statusBaru);
    setPage(1);
  }, []);

  const setLimit = useCallback((limitBaru: number) => {
    requestMode = "replace";
    setLimitState(limitBaru);
    setPage(1);
  }, []);
  const [total, setTotal] = useState(0);
  const [totalHalaman, setTotalHalaman] = useState(1);

  const adaHalamanBerikutnya = page < totalHalaman;

  const muat = useCallback(async () => {
    const nomorRequest = requestNumber + 1;
    requestNumber = nomorRequest;
    const modeRequest = requestMode;
    requestMode = "replace";
    try {
      setSedangMemuat(true);
      setError(null);
      const daftar = await api.bacaTodos(OWNER, { q, status, page, limit });
      if (nomorRequest !== requestNumber) return;
      setTodos((sebelumnya) =>
        modeRequest === "append" ? [...sebelumnya, ...daftar.todos] : daftar.todos,
      );
      setTotal(daftar.total);
      setTotalHalaman(daftar.totalHalaman);
      setPage(daftar.page);
    } catch {
      setError("Gagal memuat daftar tugas dari server");
    } finally {
      setSedangMemuat(false);
      sedangMuatLagi = false;
    }
  }, [q, status, page, limit]);

  const muatLagi = useCallback(() => {
    if (sedangMuatLagi || sedangMemuat || page >= totalHalaman) return;
    sedangMuatLagi = true;
    requestMode = "append";
    setPage((halaman) => halaman + 1);
  }, [page, sedangMemuat, totalHalaman]);

  useEffect(() => {
    const muatDenganJeda = debounce(muat, 800);
    muatDenganJeda();
    return muatDenganJeda.cancel;
  }, [muat]);

  const tambahTodo = useCallback(
    async (
      teks: string,
      prioritas: "Tinggi" | "Sedang" | "Rendah",
      deadline: string,
      kategori: string,
    ) => {
      const todoBaru = await api.tambahTodo(OWNER, teks);
      await muat();
      setTodos((daftarLama) =>
        daftarLama.map((todo) =>
          todo.id === todoBaru.id ? { ...todo, prioritas, deadline, kategori } : todo,
        ),
      );
    },
    [muat],
  );
  const ubahSelesai = useCallback(
    async (id: number) => {
      const target = todos.find((todo) => todo.id === id);
      if (!target) return;

      await api.editStatusTodo(OWNER, id, !target.selesai);
      await muat();
    },
    [todos, muat],
  );

  const hapusTodo = useCallback(
    async (id: number) => {
      await api.deleteTodo(OWNER, id);
      await muat();
    },
    [muat],
  );

  const editTodo = useCallback(
    async (
      id: number,
      teksBaru: string,
      prioritasBaru?: "Tinggi" | "Sedang" | "Rendah",
      deadlineBaru?: string,
      kategoriBaru?: string,
    ) => {
      const target = todos.find((todo) => todo.id === id);
      if (!target) return;

      const hasil = await api.editTodo(OWNER, id, {
        teks: teksBaru,
        selesai: target.selesai,
      });

      setTodos((daftarLama) =>
        daftarLama.map((todo) =>
          todo.id === id
            ? {
                ...todo,
                teks: hasil.teks,
                selesai: hasil.selesai,
                prioritas: prioritasBaru ?? target.prioritas,
                deadline: deadlineBaru ?? target.deadline,
                kategori: kategoriBaru ?? target.kategori,
              }
            : todo,
        ),
      );
    },
    [todos],
  );
  const hapusSelesai = useCallback(() => {
    setTodos((daftarLama) => daftarLama.filter((todo) => !todo.selesai));
  }, []);
  const duplikatTodo = useCallback((id: number) => {
    setTodos((daftarLama) => {
      const yangDiduplikat = daftarLama.find((todo) => todo.id === id);
      if (!yangDiduplikat) return daftarLama;
      return [...daftarLama, { ...yangDiduplikat, id: Date.now(), selesai: false }];
    });
  }, []);
  const pindahTodo = useCallback((idDari: number, idTujuan: number) => {
    if (idDari === idTujuan) return;
    setTodos((daftarLama) => {
      const dariIndex = daftarLama.findIndex((todo) => todo.id === idDari);
      const tujuanIndex = daftarLama.findIndex((todo) => todo.id === idTujuan);
      if (dariIndex === -1 || tujuanIndex === -1) return daftarLama;
      const baru = [...daftarLama];
      const [yangPindah] = baru.splice(dariIndex, 1);
      baru.splice(tujuanIndex, 0, yangPindah);
      return baru;
    });
  }, []);

  const value = useMemo(
    () => ({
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
      muatUlang: muat,
      tambahTodo,
      ubahSelesai,
      hapusTodo,
      editTodo,
      hapusSelesai,
      duplikatTodo,
      pindahTodo,
    }),
    [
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
      muat,
      tambahTodo,
      ubahSelesai,
      hapusTodo,
      editTodo,
      hapusSelesai,
      duplikatTodo,
      pindahTodo,
    ],
  );

  return <TodoContext.Provider value={value}>{children}</TodoContext.Provider>;
}

export function useTodos() {
  const context = useContext(TodoContext);

  if (context === null) {
    throw new Error("useTodos harus dipakai di dalam TodoProvider");
  }

  return context;
}
