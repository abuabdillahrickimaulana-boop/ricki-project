import { z } from "zod";

export const schemaTodo = z.object({
  teks: z.string().trim().min(3, "Todo minimal 3 karakter"),
});

export type DataTodo = z.infer<typeof schemaTodo>;

export const schemaEditTodo = z.object({
  teks: z.string().trim().min(3, "Todo minimal 3 karakter"),
  prioritas: z.enum(["Tinggi", "Sedang", "Rendah"]),
  deadline: z.string(),
  kategori: z.string(),
});

export type DataEditTodo = z.infer<typeof schemaEditTodo>;
