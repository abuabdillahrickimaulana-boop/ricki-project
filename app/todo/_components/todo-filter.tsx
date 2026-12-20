"use client";

import Tombol from "@/components/tombol";
import { PILIHAN_FILTER } from "@/data/todo";
import type { FilterTodo } from "@/types/todo";

export default function TodoFilter({
  pilihan,
  saatPilih,
}: {
  pilihan: FilterTodo;
  saatPilih: (pilihan: FilterTodo) => void;
}) {
  return (
    <div className="m-0 flex items-center gap-2 p-0" aria-label="Filter tugas">
      {PILIHAN_FILTER.map((filter) => (
        <Tombol
          key={filter.nilai}
          varian={pilihan === filter.nilai ? "utama" : "netral"}
          type="button"
          onClick={() => saatPilih(filter.nilai)}
        >
          {filter.label}
        </Tombol>
      ))}
    </div>
  );
}
