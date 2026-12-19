"use client";

type VarianTombol = "utama" | "bahaya" | "netral";

const GAYA: Record<VarianTombol, string> = {
  utama: "bg-emerald-600 text-white hover:bg-emerald-500",
  bahaya: "bg-rose-600 text-white hover:bg-rose-500",
  netral: "bg-slate-200 text-slate-700 hover:bg-slate-300",
};

export default function Tombol({
  varian = "utama",
  ...props
}: { varian?: VarianTombol } & React.ComponentProps<"button">) {
  return (
    <button
      className={`inline-flex items-center justify-center rounded-md px-3 py-1.5 text-sm leading- [17px] font-medium transition ${GAYA[varian]}`}
      {...props}
    />
  );
}
